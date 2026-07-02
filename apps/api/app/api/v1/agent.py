"""AI Agent routes: chat (sync + stream), threads, messages, memory."""

from __future__ import annotations

import json
from typing import AsyncIterator

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from langchain_core.messages import AIMessage, BaseMessage, HumanMessage

from app.agent.graph import run_chat, stream_chat
from app.api.deps import CurrentUser, DB
from app.schemas.agent import (
    ChatResponse,
    MemoryCreate,
    MemoryPublic,
    MessageCreate,
    MessagePublic,
    ThreadCreate,
    ThreadPublic,
    ThreadUpdate,
    ToolCallPublic,
)
from app.services.agent_service import AgentService

router = APIRouter(prefix="/agent", tags=["agent"])


# ---------- Threads ----------


@router.post("/threads", response_model=ThreadPublic, status_code=201)
async def create_thread(
    payload: ThreadCreate, user: CurrentUser, db: DB
) -> ThreadPublic:
    service = AgentService(db)
    thread = await service.create_thread(user.id, payload)
    return ThreadPublic.model_validate(thread)


@router.get("/threads", response_model=list[ThreadPublic])
async def list_threads(user: CurrentUser, db: DB) -> list[ThreadPublic]:
    service = AgentService(db)
    rows = await service.list_threads(user.id, limit=100)
    return [ThreadPublic.model_validate(r) for r in rows]


@router.get("/threads/{thread_id}", response_model=ThreadPublic)
async def get_thread(thread_id: str, user: CurrentUser, db: DB) -> ThreadPublic:
    service = AgentService(db)
    thread = await service.get_thread(thread_id, user.id)
    if not thread:
        raise HTTPException(status_code=404, detail="Thread không tồn tại")
    return ThreadPublic.model_validate(thread)


@router.patch("/threads/{thread_id}", response_model=ThreadPublic)
async def update_thread(
    thread_id: str, payload: ThreadUpdate, user: CurrentUser, db: DB
) -> ThreadPublic:
    service = AgentService(db)
    thread = await service.get_thread(thread_id, user.id)
    if not thread:
        raise HTTPException(status_code=404, detail="Thread không tồn tại")
    updated = await service.update_thread(thread, payload)
    return ThreadPublic.model_validate(updated)


@router.delete("/threads/{thread_id}", status_code=204)
async def delete_thread(thread_id: str, user: CurrentUser, db: DB) -> None:
    service = AgentService(db)
    thread = await service.get_thread(thread_id, user.id)
    if not thread:
        raise HTTPException(status_code=404, detail="Thread không tồn tại")
    await service.delete_thread(thread)


@router.get(
    "/threads/{thread_id}/messages",
    response_model=list[MessagePublic],
)
async def list_messages(
    thread_id: str, user: CurrentUser, db: DB
) -> list[MessagePublic]:
    service = AgentService(db)
    thread = await service.get_thread(thread_id, user.id)
    if not thread:
        raise HTTPException(status_code=404, detail="Thread không tồn tại")
    msgs = await service.list_messages(thread_id)
    return [MessagePublic.model_validate(m) for m in msgs]


# ---------- Chat (sync) ----------


@router.post("/chat", response_model=ChatResponse)
async def chat(
    payload: MessageCreate, user: CurrentUser, db: DB
) -> ChatResponse:
    """Chat đồng bộ: trả về 1 response JSON."""
    service = AgentService(db)

    thread = await service.get_thread(payload.thread_id, user.id) if payload.thread_id else None
    if thread is None:
        thread = await service.create_thread(
            user.id,
            ThreadCreate(title=payload.title or "Cuộc hội thoại mới"),
        )
    thread_id = thread.id

    # lưu user message
    user_msg = await service.add_message(thread_id, "user", payload.content)

    # load history (giới hạn 30 message gần nhất)
    history_rows = await service.list_messages(thread_id, limit=30)
    history: list[BaseMessage] = [
        _to_langchain_message(m) for m in history_rows if m.id != user_msg.id
    ]

    # chạy graph
    final_ai, used_tools = await run_chat(
        user_id=user.id,
        thread_db_id=thread_id,
        history=history,
        new_user_message=payload.content,
    )

    # lưu AI message
    ai_msg = await service.add_message(
        thread_id,
        "assistant",
        final_ai.content or "",
        meta={"model": "gpt-4o"},
    )

    # lưu tool calls
    for tc in (final_ai.tool_calls or []):
        await service.add_tool_call(
            thread_id=thread_id,
            message_id=ai_msg.id,
            tool_name=tc.get("name") or "unknown",
            input_payload=tc.get("args"),
            output_payload=None,
            status="success",
        )
    await service.commit()

    return ChatResponse(
        thread_id=thread_id,
        user_message=MessagePublic.model_validate(user_msg),
        assistant_message=MessagePublic.model_validate(ai_msg),
        used_tools=used_tools,
    )


# ---------- Chat (stream SSE) ----------


@router.post("/chat/stream")
async def chat_stream(
    payload: MessageCreate, user: CurrentUser, db: DB
) -> StreamingResponse:
    """Chat streaming qua Server-Sent Events (text/event-stream)."""

    service = AgentService(db)

    thread = await service.get_thread(payload.thread_id, user.id) if payload.thread_id else None
    if thread is None:
        thread = await service.create_thread(
            user.id,
            ThreadCreate(title=payload.title or "Cuộc hội thoại mới"),
        )
    thread_id = thread.id

    user_msg = await service.add_message(thread_id, "user", payload.content)
    history_rows = await service.list_messages(thread_id, limit=30)
    history: list[BaseMessage] = [
        _to_langchain_message(m) for m in history_rows if m.id != user_msg.id
    ]

    async def event_generator() -> AsyncIterator[str]:
        full_content = ""
        tool_calls_seen: list[dict] = []
        try:
            async for event in stream_chat(
                user_id=user.id,
                thread_db_id=thread_id,
                history=history,
                new_user_message=payload.content,
            ):
                msgs = event.get("messages") or []
                if not msgs:
                    continue
                last = msgs[-1]
                if isinstance(last, AIMessage):
                    if last.content and last.content != full_content:
                        delta = last.content[len(full_content):]
                        full_content = last.content
                        yield _sse("token", {"delta": delta})
                    if last.tool_calls:
                        for tc in last.tool_calls:
                            tool_calls_seen.append({
                                "name": tc.get("name") if isinstance(tc, dict) else getattr(tc, "name", None),
                                "args": tc.get("args") if isinstance(tc, dict) else getattr(tc, "args", None),
                            })
                            yield _sse("tool_call", tool_calls_seen[-1])
        except Exception as exc:  # noqa: BLE001
            yield _sse("error", {"message": str(exc)})
            return

        ai_msg = await service.add_message(
            thread_id, "assistant", full_content, meta={"model": "gpt-4o"}
        )
        for tc in tool_calls_seen:
            await service.add_tool_call(
                thread_id=thread_id,
                message_id=ai_msg.id,
                tool_name=tc.get("name") or "unknown",
                input_payload=tc.get("args"),
                output_payload=None,
                status="success",
            )
        await service.commit()

        yield _sse(
            "done",
            {
                "thread_id": thread_id,
                "message_id": ai_msg.id,
                "used_tools": [t.get("name") for t in tool_calls_seen],
            },
        )

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )


# ---------- Memory ----------


@router.post("/memories", response_model=MemoryPublic, status_code=201)
async def add_memory(
    payload: MemoryCreate, user: CurrentUser, db: DB
) -> MemoryPublic:
    service = AgentService(db)
    memory = await service.add_memory(user.id, payload)
    return MemoryPublic.model_validate(memory)


@router.get("/memories", response_model=list[MemoryPublic])
async def list_memories(
    user: CurrentUser,
    db: DB,
    memory_type: str | None = None,
    limit: int = 50,
) -> list[MemoryPublic]:
    service = AgentService(db)
    rows = await service.list_memories(user.id, memory_type, limit=limit)
    return [MemoryPublic.model_validate(r) for r in rows]


# ---------- helpers ----------


def _to_langchain_message(m: MessagePublic) -> BaseMessage:
    if m.role == "user":
        return HumanMessage(content=m.content)
    if m.role == "assistant":
        return AIMessage(content=m.content)
    if m.role == "system":
        from langchain_core.messages import SystemMessage
        return SystemMessage(content=m.content)
    from langchain_core.messages import ToolMessage
    return ToolMessage(content=m.content, tool_call_id="legacy")


def _sse(event: str, data: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"
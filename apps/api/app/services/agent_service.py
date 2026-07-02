"""Agent service: thread, message, memory CRUD."""

from __future__ import annotations

from typing import Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.db.models import AgentMemory, AgentMessage, AgentThread
from app.schemas.agent import MemoryCreate, ThreadCreate, ThreadUpdate


class AgentService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    # --- Threads ---

    async def create_thread(self, user_id: str, data: ThreadCreate) -> AgentThread:
        thread = AgentThread(
            user_id=user_id,
            lesson_id=data.lesson_id,
            title=data.title,
            status="active",
        )
        self.db.add(thread)
        await self.commit()
        await self.refresh(thread)
        return thread

    async def list_threads(
        self, user_id: str, *, limit: int = 50, offset: int = 0
    ) -> Sequence[AgentThread]:
        stmt = (
            select(AgentThread)
            .where(AgentThread.user_id == user_id)
            .order_by(AgentThread.updated_at.desc())
            .limit(limit)
            .offset(offset)
        )
        result = await self.db.execute(stmt)
        return result.scalars().all()

    async def get_thread(self, thread_id: str, user_id: str) -> AgentThread | None:
        stmt = (
            select(AgentThread)
            .where(AgentThread.id == thread_id, AgentThread.user_id == user_id)
            .options(selectinload(AgentThread.messages).selectinload(AgentMessage.tool_calls))
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def update_thread(
        self, thread: AgentThread, data: ThreadUpdate
    ) -> AgentThread:
        if data.title is not None:
            thread.title = data.title
        if data.status is not None:
            thread.status = data.status
        await self.commit()
        await self.refresh(thread)
        return thread

    async def delete_thread(self, thread: AgentThread) -> None:
        await self.db.delete(thread)
        await self.commit()

    # --- Messages ---

    async def add_message(
        self,
        thread_id: str,
        role: str,
        content: str,
        meta: dict | None = None,
    ) -> AgentMessage:
        message = AgentMessage(
            thread_id=thread_id,
            role=role,
            content=content,
            meta=meta,
        )
        self.db.add(message)
        await self.flush()
        return message

    async def list_messages(
        self, thread_id: str, *, limit: int = 200
    ) -> Sequence[AgentMessage]:
        stmt = (
            select(AgentMessage)
            .where(AgentMessage.thread_id == thread_id)
            .options(selectinload(AgentMessage.tool_calls))
            .order_by(AgentMessage.created_at.asc())
            .limit(limit)
        )
        result = await self.db.execute(stmt)
        return result.scalars().all()

    async def add_tool_call(
        self,
        thread_id: str,
        message_id: str | None,
        tool_name: str,
        input_payload: dict | list | None,
        output_payload: dict | list | str | None,
        status: str = "success",
        error_message: str | None = None,
    ) -> None:
        from app.db.models import AgentToolCall

        call = AgentToolCall(
            thread_id=thread_id,
            message_id=message_id,
            tool_name=tool_name,
            input_payload=input_payload,
            output_payload=output_payload,
            status=status,
            error_message=error_message,
        )
        self.db.add(call)
        await self.flush()

    # --- Memory ---

    async def add_memory(self, user_id: str, data: MemoryCreate) -> AgentMemory:
        memory = AgentMemory(
            user_id=user_id,
            memory_type=data.memory_type,
            content=data.content,
            meta=data.meta,
            importance=data.importance,
        )
        self.db.add(memory)
        await self.commit()
        await self.refresh(memory)
        return memory

    async def list_memories(
        self,
        user_id: str,
        memory_type: str | None = None,
        *,
        limit: int = 20,
    ) -> Sequence[AgentMemory]:
        stmt = (
            select(AgentMemory)
            .where(AgentMemory.user_id == user_id)
            .order_by(AgentMemory.importance.desc(), AgentMemory.updated_at.desc())
            .limit(limit)
        )
        if memory_type:
            stmt = stmt.where(AgentMemory.memory_type == memory_type)
        result = await self.db.execute(stmt)
        return result.scalars().all()

    async def commit(self) -> None:
        await self.db.commit()

    async def flush(self) -> None:
        await self.db.flush()

    async def refresh(self, obj) -> None:
        await self.db.refresh(obj)
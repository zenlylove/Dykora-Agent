"""LangGraph graph: tutor agent."""

from __future__ import annotations

import os
from typing import Annotated, Any

from langchain_core.messages import AIMessage, BaseMessage, HumanMessage, SystemMessage
from langchain_openai import ChatOpenAI
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode, tools_condition
from typing_extensions import TypedDict

from app.agent.prompts import SYSTEM_PROMPT, WELCOME_PROMPT
from app.agent.tools import ALL_TOOLS
from app.core.config import settings


class TutorState(TypedDict):
    """State of the tutor agent.

    - messages: chat history (LangGraph adds messages automatically)
    - user_id: current user (set per-request)
    - thread_db_id: our DB thread UUID (for persisting messages)
    """

    messages: Annotated[list[BaseMessage], add_messages]
    user_id: str
    thread_db_id: str


def _build_llm() -> ChatOpenAI:
    api_key = settings.openai_api_key or os.getenv("OPENAI_API_KEY", "")
    if not api_key:
        raise RuntimeError(
            "OPENAI_API_KEY chưa được cấu hình. Sửa file .env hoặc biến môi trường."
        )
    return ChatOpenAI(
        model=settings.openai_model,
        temperature=settings.agent_temperature,
        api_key=api_key,
        max_retries=2,
    ).bind_tools(ALL_TOOLS)


async def tutor_node(state: TutorState) -> dict[str, Any]:
    llm = _build_llm()
    messages: list[BaseMessage] = [
        SystemMessage(content=SYSTEM_PROMPT),
        *state["messages"],
    ]
    response: AIMessage = await llm.ainvoke(messages)
    return {"messages": [response]}


def should_continue(state: TutorState) -> str:
    """Quyết định đi tiếp tools hay END."""
    last = state["messages"][-1]
    if isinstance(last, AIMessage) and last.tool_calls:
        return "tools"
    return END


def build_graph(checkpointer: Any | None = None):
    """Build the tutor graph.

    Args:
        checkpointer: LangGraph checkpointer. Mặc định InMemorySaver cho dev.
            Sau này có thể thay bằng MySQLCheckpointSaver tự viết.
    """
    builder = StateGraph(TutorState)

    builder.add_node("tutor", tutor_node)
    builder.add_node("tools", ToolNode(ALL_TOOLS))

    builder.add_edge(START, "tutor")
    builder.add_conditional_edges("tutor", should_continue, {"tools": "tools", END: END})
    builder.add_edge("tools", "tutor")

    saver = checkpointer or InMemorySaver()
    return builder.compile(checkpointer=saver)


# Singleton (rebuild trong main.py để có thể swap checkpointer)
_graph_instance = None


def get_graph():
    global _graph_instance
    if _graph_instance is None:
        _graph_instance = build_graph()
    return _graph_instance


async def run_chat(
    user_id: str,
    thread_db_id: str,
    history: list[BaseMessage],
    new_user_message: str,
    *,
    graph_config: dict | None = None,
) -> tuple[AIMessage, list[str]]:
    """Chạy graph với history + message mới.

    Returns:
        (final AI message, list tool names đã gọi)
    """
    graph = get_graph()
    cfg = graph_config or {
        "configurable": {"thread_id": f"{user_id}:{thread_db_id}"},
    }

    used_tools: list[str] = []
    state: TutorState = {
        "messages": [*history, HumanMessage(content=new_user_message)],
        "user_id": user_id,
        "thread_db_id": thread_db_id,
    }

    final_state = await graph.ainvoke(state, config=cfg)

    for msg in final_state["messages"]:
        if isinstance(msg, AIMessage):
            for tc in (msg.tool_calls or []):
                name = tc.get("name") if isinstance(tc, dict) else getattr(tc, "name", None)
                if name and name not in used_tools:
                    used_tools.append(name)

    ai_messages = [m for m in final_state["messages"] if isinstance(m, AIMessage)]
    last_ai = ai_messages[-1] if ai_messages else AIMessage(content="(không có phản hồi)")

    return last_ai, used_tools


async def stream_chat(
    user_id: str,
    thread_db_id: str,
    history: list[BaseMessage],
    new_user_message: str,
    *,
    graph_config: dict | None = None,
):
    """Stream từng event từ graph (dùng cho SSE)."""
    graph = get_graph()
    cfg = graph_config or {
        "configurable": {"thread_id": f"{user_id}:{thread_db_id}"},
    }
    state: TutorState = {
        "messages": [*history, HumanMessage(content=new_user_message)],
        "user_id": user_id,
        "thread_db_id": thread_db_id,
    }

    async for event in graph.astream(state, config=cfg, stream_mode="values"):
        yield event


__all__ = [
    "TutorState",
    "build_graph",
    "get_graph",
    "run_chat",
    "stream_chat",
    "WELCOME_PROMPT",
]
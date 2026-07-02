"""AI Agent schemas (threads, messages, chat)."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import Field

from app.schemas.common import BaseSchema, IDSchema, TimestampSchema

MessageRole = Literal["system", "user", "assistant", "tool"]
ThreadStatus = Literal["active", "archived"]
MemoryType = Literal["preference", "mistake", "level", "goal", "note"]


# --- Threads ---


class ThreadCreate(BaseSchema):
    title: str | None = Field(default=None, max_length=255)
    lesson_id: str | None = None


class ThreadUpdate(BaseSchema):
    title: str | None = Field(default=None, max_length=255)
    status: ThreadStatus | None = None


class ThreadPublic(IDSchema, TimestampSchema):
    user_id: str
    lesson_id: str | None
    title: str | None
    status: ThreadStatus


# --- Messages ---


class MessageCreate(BaseSchema):
    content: str = Field(min_length=1)
    lesson_id: str | None = None
    title: str | None = Field(default=None, max_length=255)


class MessagePublic(IDSchema):
    thread_id: str
    role: MessageRole
    content: str
    meta: dict[str, Any] | None = Field(default=None, alias="metadata")
    created_at: datetime
    tool_calls: list["ToolCallPublic"] = []


class ToolCallPublic(IDSchema):
    thread_id: str
    message_id: str | None
    tool_name: str
    input_payload: dict[str, Any] | list[Any] | None = Field(default=None, alias="input")
    output_payload: dict[str, Any] | list[Any] | str | None = Field(default=None, alias="output")
    status: str
    error_message: str | None
    created_at: datetime


# --- Memory ---


class MemoryCreate(BaseSchema):
    memory_type: MemoryType
    content: str
    meta: dict[str, Any] | None = Field(default=None, alias="metadata")
    importance: int = Field(default=1, ge=1, le=5)


class MemoryPublic(IDSchema, TimestampSchema):
    user_id: str
    memory_type: MemoryType
    content: str
    meta: dict[str, Any] | None = Field(default=None, alias="metadata")
    importance: int


# --- Chat (response) ---


class ChatResponse(BaseSchema):
    thread_id: str
    user_message: MessagePublic
    assistant_message: MessagePublic
    used_tools: list[str] = []


MessagePublic.model_rebuild()
"""Agent-related models: threads, messages, tool calls, memories."""

from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import JSON, DateTime, Enum, ForeignKey, Index, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, UUIDPKMixin

if TYPE_CHECKING:
    from app.db.models.lesson import Lesson
    from app.db.models.user import User


class AgentThread(UUIDPKMixin, TimestampMixin, Base):
    __tablename__ = "agent_threads"

    user_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    lesson_id: Mapped[str | None] = mapped_column(
        String(36),
        ForeignKey("lessons.id", ondelete="SET NULL"),
        nullable=True,
    )
    title: Mapped[str | None] = mapped_column(String(255), nullable=True)
    status: Mapped[str] = mapped_column(
        Enum("active", "archived", name="thread_status"),
        nullable=False,
        default="active",
    )

    messages: Mapped[list["AgentMessage"]] = relationship(
        "AgentMessage",
        back_populates="thread",
        cascade="all, delete-orphan",
        order_by="AgentMessage.created_at",
        lazy="selectin",
    )

    __table_args__ = (
        Index("idx_agent_threads_user_updated", "user_id", "updated_at"),
    )


class AgentMessage(UUIDPKMixin, Base):
    __tablename__ = "agent_messages"

    thread_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("agent_threads.id", ondelete="CASCADE"),
        nullable=False,
    )
    role: Mapped[str] = mapped_column(
        Enum("system", "user", "assistant", "tool", name="message_role"),
        nullable=False,
    )
    content: Mapped[str] = mapped_column(Text(length=2**24), nullable=False)  # MEDIUMTEXT
    meta: Mapped[dict | None] = mapped_column("metadata", JSON, nullable=True)
    created_at: Mapped["DateTime"] = mapped_column(  # type: ignore[name-defined]
        DateTime(timezone=False),
        nullable=False,
        server_default=func.current_timestamp(),
    )

    thread: Mapped["AgentThread"] = relationship("AgentThread", back_populates="messages")
    tool_calls: Mapped[list["AgentToolCall"]] = relationship(
        "AgentToolCall",
        back_populates="message",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    __table_args__ = (
        Index("idx_agent_messages_thread_created", "thread_id", "created_at"),
    )


class AgentToolCall(UUIDPKMixin, Base):
    __tablename__ = "agent_tool_calls"

    thread_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("agent_threads.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    message_id: Mapped[str | None] = mapped_column(
        String(36),
        ForeignKey("agent_messages.id", ondelete="SET NULL"),
        nullable=True,
    )
    tool_name: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    input_payload: Mapped[dict | list | None] = mapped_column("input", JSON, nullable=True)
    output_payload: Mapped[dict | list | str | None] = mapped_column("output", JSON, nullable=True)
    status: Mapped[str] = mapped_column(
        Enum("success", "error", name="tool_call_status"),
        nullable=False,
        default="success",
    )
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped["DateTime"] = mapped_column(  # type: ignore[name-defined]
        DateTime(timezone=False),
        nullable=False,
        server_default=func.current_timestamp(),
    )

    message: Mapped["AgentMessage | None"] = relationship(
        "AgentMessage", back_populates="tool_calls"
    )


class AgentMemory(UUIDPKMixin, TimestampMixin, Base):
    __tablename__ = "agent_memories"

    user_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    memory_type: Mapped[str] = mapped_column(
        Enum("preference", "mistake", "level", "goal", "note", name="memory_type"),
        nullable=False,
    )
    content: Mapped[str] = mapped_column(Text, nullable=False)
    meta: Mapped[dict | None] = mapped_column("metadata", JSON, nullable=True)
    importance: Mapped[int] = mapped_column(Integer, nullable=False, default=1)

    __table_args__ = (
        Index("idx_memories_user_type", "user_id", "memory_type"),
    )
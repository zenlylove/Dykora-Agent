"""Quiz model."""

from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import JSON, Enum, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, UUIDPKMixin

if TYPE_CHECKING:
    from app.db.models.lesson import Lesson


class Quiz(UUIDPKMixin, Base):
    __tablename__ = "quizzes"

    lesson_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("lessons.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    type: Mapped[str] = mapped_column(
        Enum(
            "multiple_choice", "typing", "matching", "listening",
            name="quiz_type",
        ),
        nullable=False,
    )
    question: Mapped[str] = mapped_column(Text, nullable=False)
    options: Mapped[dict | list | None] = mapped_column(JSON, nullable=True)
    correct_answer: Mapped[dict | list] = mapped_column(JSON, nullable=False)
    explanation: Mapped[str | None] = mapped_column(Text, nullable=True)
    difficulty: Mapped[str] = mapped_column(
        Enum("easy", "medium", "hard", name="quiz_difficulty"),
        nullable=False,
        default="easy",
    )

    lesson: Mapped["Lesson"] = relationship("Lesson", back_populates="quizzes")
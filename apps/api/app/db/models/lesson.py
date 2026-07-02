"""Lesson, Vocabulary, Grammar, Quiz models."""

from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import JSON, Boolean, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, UUIDPKMixin

if TYPE_CHECKING:
    from app.db.models.quiz import Quiz
    from app.db.models.vocab import Vocabulary
    from app.db.models.grammar import GrammarPoint


class Lesson(UUIDPKMixin, TimestampMixin, Base):
    __tablename__ = "lessons"

    title: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(String(255), nullable=False, unique=True, index=True)
    level: Mapped[str] = mapped_column(
        Enum(
            "beginner", "hsk1", "hsk2", "hsk3", "hsk4", "hsk5", "hsk6",
            name="lesson_level",
        ),
        nullable=False,
        index=True,
    )
    topic: Mapped[str | None] = mapped_column(String(100), nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    content: Mapped[str | None] = mapped_column(Text(length=2**24), nullable=True)  # MEDIUMTEXT
    order_index: Mapped[int] = mapped_column(Integer, nullable=False, default=0, index=True)
    is_published: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

    vocabularies: Mapped[list["Vocabulary"]] = relationship(
        "Vocabulary",
        back_populates="lesson",
        cascade="all, delete-orphan",
        order_by="Vocabulary.order_index",
        lazy="selectin",
    )
    grammar_points: Mapped[list["GrammarPoint"]] = relationship(
        "GrammarPoint",
        back_populates="lesson",
        cascade="all, delete-orphan",
        order_by="GrammarPoint.order_index",
        lazy="selectin",
    )
    quizzes: Mapped[list["Quiz"]] = relationship(
        "Quiz",
        back_populates="lesson",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
"""Vocabulary model."""

from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, UUIDPKMixin

if TYPE_CHECKING:
    from app.db.models.lesson import Lesson


class Vocabulary(UUIDPKMixin, Base):
    __tablename__ = "vocabularies"

    lesson_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("lessons.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    hanzi: Mapped[str] = mapped_column(String(100), nullable=False)
    pinyin: Mapped[str] = mapped_column(String(255), nullable=False)
    meaning_vi: Mapped[str] = mapped_column(Text, nullable=False)
    example_cn: Mapped[str | None] = mapped_column(Text, nullable=True)
    example_pinyin: Mapped[str | None] = mapped_column(Text, nullable=True)
    example_vi: Mapped[str | None] = mapped_column(Text, nullable=True)
    audio_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    order_index: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    lesson: Mapped["Lesson"] = relationship("Lesson", back_populates="vocabularies")
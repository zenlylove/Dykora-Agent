"""Lesson / Vocabulary / Grammar / Quiz service."""

from __future__ import annotations

from typing import Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.db.models import GrammarPoint, Lesson, Quiz, Vocabulary
from app.schemas.lesson import (
    GrammarPointCreate,
    LessonCreate,
    LessonUpdate,
    QuizCreate,
    VocabularyCreate,
)


class LessonService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def list_lessons(
        self,
        *,
        level: str | None = None,
        is_published: bool | None = True,
        limit: int = 50,
        offset: int = 0,
    ) -> Sequence[Lesson]:
        stmt = select(Lesson).order_by(Lesson.level, Lesson.order_index)
        if level:
            stmt = stmt.where(Lesson.level == level)
        if is_published is not None:
            stmt = stmt.where(Lesson.is_published == is_published)
        stmt = stmt.limit(limit).offset(offset)
        result = await self.db.execute(stmt)
        return result.scalars().unique().all()

    async def get_lesson(self, lesson_id: str) -> Lesson | None:
        stmt = (
            select(Lesson)
            .where(Lesson.id == lesson_id)
            .options(
                selectinload(Lesson.vocabularies),
                selectinload(Lesson.grammar_points),
                selectinload(Lesson.quizzes),
            )
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def get_lesson_by_slug(self, slug: str) -> Lesson | None:
        stmt = select(Lesson).where(Lesson.slug == slug)
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def create_lesson(self, data: LessonCreate) -> Lesson:
        lesson = Lesson(
            title=data.title,
            slug=data.slug,
            level=data.level,
            topic=data.topic,
            description=data.description,
            content=data.content,
            order_index=data.order_index,
            is_published=data.is_published,
        )
        self.db.add(lesson)
        await self.flush()

        for i, v in enumerate(data.vocabularies or []):
            self.db.add(Vocabulary(**self._vocab_payload(lesson.id, v, i)))

        for i, g in enumerate(data.grammar_points or []):
            self.db.add(GrammarPoint(**self._grammar_payload(lesson.id, g, i)))

        for q in data.quizzes or []:
            self.db.add(self._quiz_entity(lesson.id, q))

        await self.commit()
        await self.refresh(lesson, attribute_names=["vocabularies", "grammar_points", "quizzes"])
        return lesson

    async def update_lesson(self, lesson: Lesson, data: LessonUpdate) -> Lesson:
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(lesson, field, value)
        await self.commit()
        await self.refresh(lesson)
        return lesson

    async def delete_lesson(self, lesson: Lesson) -> None:
        await self.db.delete(lesson)
        await self.commit()

    async def add_vocabulary(self, lesson_id: str, data: VocabularyCreate) -> Vocabulary:
        vocab = Vocabulary(**self._vocab_payload(lesson_id, data, 0))
        self.db.add(vocab)
        await self.commit()
        await self.refresh(vocab)
        return vocab

    async def add_grammar_point(self, lesson_id: str, data: GrammarPointCreate) -> GrammarPoint:
        gp = GrammarPoint(**self._grammar_payload(lesson_id, data, 0))
        self.db.add(gp)
        await self.commit()
        await self.refresh(gp)
        return gp

    async def add_quiz(self, lesson_id: str, data: QuizCreate) -> Quiz:
        quiz = self._quiz_entity(lesson_id, data)
        self.db.add(quiz)
        await self.commit()
        await self.refresh(quiz)
        return quiz

    async def search_context(self, lesson_id: str, query: str, top_k: int = 8) -> str:
        """Trả về context text cho agent (không dùng vector, chỉ LIKE)."""
        lesson = await self.get_lesson(lesson_id)
        if not lesson:
            return ""

        lines: list[str] = [
            f"### Bài học: {lesson.title} (level={lesson.level})",
            lesson.description or "",
            "",
            "### Nội dung:",
            lesson.content or "",
            "",
        ]

        if lesson.vocabularies:
            lines.append("### Từ vựng:")
            for v in lesson.vocabularies:
                if self._matches(v.hanzi + v.pinyin + v.meaning_vi, query):
                    lines.append(f"- {v.hanzi} ({v.pinyin}) — {v.meaning_vi}")

        if lesson.grammar_points:
            lines.append("\n### Ngữ pháp:")
            for g in lesson.grammar_points:
                if self._matches(g.title + g.explanation_vi, query):
                    lines.append(f"- {g.title}: {g.explanation_vi}")

        if lesson.quizzes:
            lines.append("\n### Quiz:")
            for q in lesson.quizzes[:top_k]:
                lines.append(f"- [{q.type}] {q.question}")

        return "\n".join(lines).strip()

    @staticmethod
    def _matches(text: str, query: str) -> bool:
        q = query.lower().strip()
        if not q:
            return True
        return q in (text or "").lower()

    @staticmethod
    def _vocab_payload(lesson_id: str, data: VocabularyCreate, idx: int) -> dict:
        payload = data.model_dump()
        order = payload.pop("order_index", idx)
        return {"lesson_id": lesson_id, "order_index": order, **payload}

    @staticmethod
    def _grammar_payload(lesson_id: str, data: GrammarPointCreate, idx: int) -> dict:
        payload = data.model_dump()
        order = payload.pop("order_index", idx)
        return {"lesson_id": lesson_id, "order_index": order, **payload}

    @staticmethod
    def _quiz_entity(lesson_id: str, data: QuizCreate) -> Quiz:
        return Quiz(lesson_id=lesson_id, **data.model_dump())

    async def commit(self) -> None:
        await self.db.commit()

    async def flush(self) -> None:
        await self.db.flush()

    async def refresh(self, obj, attribute_names: list[str] | None = None) -> None:
        await self.db.refresh(obj, attribute_names=attribute_names)
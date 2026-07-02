"""Lesson routes."""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, HTTPException, Query

from app.api.deps import DB
from app.schemas.lesson import (
    GrammarPointCreate,
    GrammarPointPublic,
    LessonCreate,
    LessonPublic,
    LessonSummary,
    LessonUpdate,
    QuizCreate,
    QuizPublic,
    VocabularyCreate,
    VocabularyPublic,
)
from app.services.lesson_service import LessonService

router = APIRouter(prefix="/lessons", tags=["lessons"])


@router.get("", response_model=list[LessonSummary])
async def list_lessons(
    db: DB,
    level: Literal["beginner", "hsk1", "hsk2", "hsk3", "hsk4", "hsk5", "hsk6"] | None = Query(None),
    published: bool = Query(True),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
) -> list[LessonSummary]:
    service = LessonService(db)
    rows = await service.list_lessons(
        level=level, is_published=published, limit=limit, offset=offset
    )
    return [LessonSummary.model_validate(r) for r in rows]


@router.get("/{lesson_id}", response_model=LessonPublic)
async def get_lesson(lesson_id: str, db: DB) -> LessonPublic:
    service = LessonService(db)
    lesson = await service.get_lesson(lesson_id)
    if not lesson:
        raise HTTPException(status_code=404, detail="Bài học không tồn tại")
    return LessonPublic.model_validate(lesson)


@router.post("", response_model=LessonPublic, status_code=201)
async def create_lesson(payload: LessonCreate, db: DB) -> LessonPublic:
    service = LessonService(db)
    if await service.get_lesson_by_slug(payload.slug):
        raise HTTPException(status_code=409, detail="Slug đã tồn tại")
    lesson = await service.create_lesson(payload)
    return LessonPublic.model_validate(lesson)


@router.patch("/{lesson_id}", response_model=LessonPublic)
async def update_lesson(
    lesson_id: str, payload: LessonUpdate, db: DB
) -> LessonPublic:
    service = LessonService(db)
    lesson = await service.get_lesson(lesson_id)
    if not lesson:
        raise HTTPException(status_code=404, detail="Bài học không tồn tại")
    updated = await service.update_lesson(lesson, payload)
    return LessonPublic.model_validate(updated)


@router.delete("/{lesson_id}", status_code=204)
async def delete_lesson(lesson_id: str, db: DB) -> None:
    service = LessonService(db)
    lesson = await service.get_lesson(lesson_id)
    if not lesson:
        raise HTTPException(status_code=404, detail="Bài học không tồn tại")
    await service.delete_lesson(lesson)


@router.post(
    "/{lesson_id}/vocabularies",
    response_model=VocabularyPublic,
    status_code=201,
)
async def add_vocab(
    lesson_id: str, payload: VocabularyCreate, db: DB
) -> VocabularyPublic:
    service = LessonService(db)
    if not await service.get_lesson(lesson_id):
        raise HTTPException(status_code=404, detail="Bài học không tồn tại")
    vocab = await service.add_vocabulary(lesson_id, payload)
    return VocabularyPublic.model_validate(vocab)


@router.post(
    "/{lesson_id}/grammar-points",
    response_model=GrammarPointPublic,
    status_code=201,
)
async def add_grammar(
    lesson_id: str, payload: GrammarPointCreate, db: DB
) -> GrammarPointPublic:
    service = LessonService(db)
    if not await service.get_lesson(lesson_id):
        raise HTTPException(status_code=404, detail="Bài học không tồn tại")
    gp = await service.add_grammar_point(lesson_id, payload)
    return GrammarPointPublic.model_validate(gp)


@router.post(
    "/{lesson_id}/quizzes",
    response_model=QuizPublic,
    status_code=201,
)
async def add_quiz(
    lesson_id: str, payload: QuizCreate, db: DB
) -> QuizPublic:
    service = LessonService(db)
    if not await service.get_lesson(lesson_id):
        raise HTTPException(status_code=404, detail="Bài học không tồn tại")
    quiz = await service.add_quiz(lesson_id, payload)
    return QuizPublic.model_validate(quiz)
"""Lesson / Vocabulary / Grammar / Quiz schemas."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import Field

from app.schemas.common import BaseSchema, IDSchema, TimestampSchema

ChineseLevel = Literal["beginner", "hsk1", "hsk2", "hsk3", "hsk4", "hsk5", "hsk6"]
QuizType = Literal["multiple_choice", "typing", "matching", "listening"]
QuizDifficulty = Literal["easy", "medium", "hard"]


# --- Vocabulary ---


class VocabularyBase(BaseSchema):
    hanzi: str = Field(max_length=100)
    pinyin: str = Field(max_length=255)
    meaning_vi: str
    example_cn: str | None = None
    example_pinyin: str | None = None
    example_vi: str | None = None
    audio_url: str | None = Field(default=None, max_length=1024)
    order_index: int = 0


class VocabularyCreate(VocabularyBase):
    pass


class VocabularyPublic(VocabularyBase, IDSchema):
    lesson_id: str


# --- Grammar ---


class GrammarPointBase(BaseSchema):
    title: str = Field(max_length=255)
    pattern: str | None = Field(default=None, max_length=255)
    explanation_vi: str
    examples: list[dict[str, Any]] | None = None
    order_index: int = 0


class GrammarPointCreate(GrammarPointBase):
    pass


class GrammarPointPublic(GrammarPointBase, IDSchema):
    lesson_id: str


# --- Quiz ---


class QuizBase(BaseSchema):
    type: QuizType
    question: str
    options: dict[str, Any] | list[Any] | None = None
    correct_answer: dict[str, Any] | list[Any]
    explanation: str | None = None
    difficulty: QuizDifficulty = "easy"


class QuizCreate(QuizBase):
    pass


class QuizPublic(QuizBase, IDSchema):
    lesson_id: str


# --- Lesson ---


class LessonBase(BaseSchema):
    title: str = Field(max_length=255)
    slug: str = Field(max_length=255)
    level: ChineseLevel
    topic: str | None = Field(default=None, max_length=100)
    description: str | None = None
    content: str | None = None
    order_index: int = 0
    is_published: bool = False


class LessonCreate(LessonBase):
    vocabularies: list[VocabularyCreate] | None = None
    grammar_points: list[GrammarPointCreate] | None = None
    quizzes: list[QuizCreate] | None = None


class LessonUpdate(BaseSchema):
    title: str | None = Field(default=None, max_length=255)
    topic: str | None = Field(default=None, max_length=100)
    description: str | None = None
    content: str | None = None
    order_index: int | None = None
    is_published: bool | None = None


class LessonSummary(IDSchema, TimestampSchema):
    title: str
    slug: str
    level: ChineseLevel
    topic: str | None
    description: str | None
    order_index: int
    is_published: bool


class LessonPublic(LessonSummary):
    content: str | None
    vocabularies: list[VocabularyPublic] = []
    grammar_points: list[GrammarPointPublic] = []
    quizzes: list[QuizPublic] = []
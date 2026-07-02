"""Progress / Game schemas."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import Field

from app.schemas.common import BaseSchema, IDSchema

ProgressStatus = Literal["not_started", "in_progress", "completed"]
GameType = Literal["flashcard", "matching", "listening", "pinyin_typing", "ai_quiz_battle"]


# --- Progress ---


class ProgressUpsert(BaseSchema):
    lesson_id: str
    status: ProgressStatus
    score: float = Field(default=0, ge=0, le=100)
    xp_earned: int = Field(default=0, ge=0)
    mistake_summary: dict[str, Any] | None = None


class ProgressPublic(IDSchema):
    user_id: str
    lesson_id: str
    status: ProgressStatus
    score: float
    xp_earned: int
    completed_at: datetime | None
    last_seen_at: datetime
    mistake_summary: dict[str, Any] | None


# --- Game ---


class GameStartRequest(BaseSchema):
    game_type: GameType
    lesson_id: str | None = None


class GameScoreSubmit(BaseSchema):
    game_type: GameType
    lesson_id: str | None = None
    score: int = Field(ge=0)
    correct_count: int = Field(default=0, ge=0)
    wrong_count: int = Field(default=0, ge=0)
    xp_earned: int = Field(default=0, ge=0)
    duration_seconds: int | None = Field(default=None, ge=0)
    payload: dict[str, Any] | None = None


class GameSessionPublic(IDSchema):
    user_id: str
    lesson_id: str | None
    game_type: GameType
    score: int
    correct_count: int
    wrong_count: int
    xp_earned: int
    duration_seconds: int | None
    payload: dict[str, Any] | None
    created_at: datetime
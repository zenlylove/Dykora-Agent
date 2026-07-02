"""User / Auth schemas."""

from __future__ import annotations

from datetime import date, datetime
from typing import Any, Literal

from pydantic import EmailStr, Field

from app.schemas.common import BaseSchema, IDSchema, TimestampSchema

ChineseLevel = Literal["beginner", "hsk1", "hsk2", "hsk3", "hsk4", "hsk5", "hsk6"]
UserRole = Literal["student", "admin"]


# --- Requests ---


class UserRegister(BaseSchema):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    display_name: str | None = Field(default=None, max_length=100)
    chinese_level: ChineseLevel = "beginner"


class UserLogin(BaseSchema):
    email: EmailStr
    password: str


class TokenRefreshRequest(BaseSchema):
    refresh_token: str


class UserUpdate(BaseSchema):
    display_name: str | None = Field(default=None, max_length=100)
    avatar_url: str | None = Field(default=None, max_length=1024)


class ProfileUpdate(BaseSchema):
    chinese_level: ChineseLevel | None = None
    daily_goal_minutes: int | None = Field(default=None, ge=5, le=240)
    preferences: dict[str, Any] | None = None


# --- Responses ---


class TokenPair(BaseSchema):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int


class UserPublic(IDSchema, TimestampSchema):
    email: EmailStr
    display_name: str | None
    avatar_url: str | None
    role: UserRole
    is_active: bool
    last_login_at: datetime | None


class UserProfilePublic(BaseSchema):
    id: str
    user_id: str
    chinese_level: ChineseLevel
    xp: int
    streak_days: int
    last_study_date: date | None
    daily_goal_minutes: int
    preferences: dict[str, Any] | None
    created_at: datetime
    updated_at: datetime


class UserWithProfile(UserPublic):
    profile: UserProfilePublic | None


class UserStats(BaseSchema):
    total_xp: int
    streak_days: int
    lessons_completed: int
    lessons_in_progress: int
    games_played: int
    total_study_minutes: int
    last_study_date: date | None
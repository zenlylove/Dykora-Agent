"""User service."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Sequence

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.security import hash_password, verify_password
from app.db.models import User, UserProfile
from app.schemas.user import ProfileUpdate, UserRegister, UserUpdate


class UserService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_by_id(self, user_id: str) -> User | None:
        stmt = (
            select(User)
            .where(User.id == user_id)
            .options(selectinload(User.profile))
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def get_by_email(self, email: str) -> User | None:
        stmt = select(User).where(User.email == email.lower())
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def create_user(
        self,
        data: UserRegister,
    ) -> User:
        existing = await self.get_by_email(data.email)
        if existing:
            raise ValueError("Email already registered")

        user = User(
            email=data.email.lower(),
            password_hash=hash_password(data.password),
            display_name=data.display_name,
            role="student",
            is_active=True,
        )
        self.db.add(user)
        await self.flush()

        profile = UserProfile(
            user_id=user.id,
            chinese_level=data.chinese_level,
            xp=0,
            streak_days=0,
            daily_goal_minutes=15,
            preferences={},
        )
        self.db.add(profile)
        await self.flush()
        await self.commit()
        await self.refresh(user, attribute_names=["profile"])
        return user

    async def authenticate(self, email: str, password: str) -> User | None:
        user = await self.get_by_email(email)
        if not user or not user.is_active:
            return None
        if not verify_password(password, user.password_hash):
            return None
        user.last_login_at = datetime.now(tz=timezone.utc).replace(tzinfo=None)
        await self.db.commit()
        return user

    async def update_user(self, user: User, data: UserUpdate) -> User:
        if data.display_name is not None:
            user.display_name = data.display_name
        if data.avatar_url is not None:
            user.avatar_url = data.avatar_url
        await self.db.commit()
        await self.db.refresh(user)
        return user

    async def update_profile(self, profile: UserProfile, data: ProfileUpdate) -> UserProfile:
        if data.chinese_level is not None:
            profile.chinese_level = data.chinese_level
        if data.daily_goal_minutes is not None:
            profile.daily_goal_minutes = data.daily_goal_minutes
        if data.preferences is not None:
            profile.preferences = data.preferences
        await self.db.commit()
        await self.db.refresh(profile)
        return profile

    async def list_users(self, *, limit: int = 50, offset: int = 0) -> Sequence[User]:
        stmt = (
            select(User)
            .options(selectinload(User.profile))
            .order_by(User.created_at.desc())
            .limit(limit)
            .offset(offset)
        )
        result = await self.db.execute(stmt)
        return result.scalars().all()

    async def add_xp(self, user_id: str, xp_delta: int) -> None:
        stmt = select(UserProfile).where(UserProfile.user_id == user_id)
        result = await self.db.execute(stmt)
        profile = result.scalar_one_or_none()
        if profile:
            profile.xp = max(0, profile.xp + xp_delta)
            await self.db.commit()

    async def get_stats(self, user_id: str) -> dict:
        from app.db.models import GameSession, UserProgress

        progress_stmt = select(UserProgress).where(UserProgress.user_id == user_id)
        progress_result = await self.db.execute(progress_stmt)
        progresses = progress_result.scalars().all()

        completed = sum(1 for p in progresses if p.status == "completed")
        in_progress = sum(1 for p in progresses if p.status == "in_progress")
        total_xp = sum(p.xp_earned for p in progresses)

        games_stmt = select(func.count(GameSession.id)).where(GameSession.user_id == user_id)
        games_count = (await self.db.execute(games_stmt)).scalar_one()

        profile_stmt = select(UserProfile).where(UserProfile.user_id == user_id)
        profile = (await self.db.execute(profile_stmt)).scalar_one_or_none()

        return {
            "total_xp": total_xp + (profile.xp if profile else 0),
            "streak_days": profile.streak_days if profile else 0,
            "lessons_completed": completed,
            "lessons_in_progress": in_progress,
            "games_played": games_count,
            "total_study_minutes": 0,
            "last_study_date": profile.last_study_date if profile else None,
        }

    async def commit(self) -> None:
        await self.db.commit()

    async def flush(self) -> None:
        await self.db.flush()

    async def refresh(self, obj) -> None:
        await self.db.refresh(obj)
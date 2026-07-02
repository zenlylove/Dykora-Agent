"""Game session service."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import GameSession, UserProfile
from app.schemas.progress import GameScoreSubmit


class GameService:
    MAX_SCORE_PER_MIN = 200

    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def submit_score(
        self, user_id: str, data: GameScoreSubmit
    ) -> GameSession:
        data.score = self._sanitize_score(data)

        session = GameSession(
            user_id=user_id,
            lesson_id=data.lesson_id,
            game_type=data.game_type,
            score=data.score,
            correct_count=data.correct_count,
            wrong_count=data.wrong_count,
            xp_earned=data.xp_earned,
            duration_seconds=data.duration_seconds,
            payload=data.payload,
        )
        self.db.add(session)

        if data.xp_earned > 0:
            stmt = select(UserProfile).where(UserProfile.user_id == user_id)
            profile = (await self.db.execute(stmt)).scalar_one_or_none()
            if profile:
                profile.xp = max(0, profile.xp + data.xp_earned)
                profile.last_study_date = datetime.now(tz=timezone.utc).date()

        await self.db.commit()
        await self.db.refresh(session)
        return session

    async def list_sessions(
        self,
        user_id: str,
        *,
        limit: int = 50,
        offset: int = 0,
    ) -> Sequence[GameSession]:
        stmt = (
            select(GameSession)
            .where(GameSession.user_id == user_id)
            .order_by(GameSession.created_at.desc())
            .limit(limit)
            .offset(offset)
        )
        result = await self.db.execute(stmt)
        return result.scalars().all()

    def _sanitize_score(self, data: GameScoreSubmit) -> int:
        """Không tin tưởng score tuyệt đối từ frontend; cap theo duration."""
        if data.duration_seconds and data.duration_seconds > 0:
            cap = int(data.duration_seconds / 60 * self.MAX_SCORE_PER_MIN)
            return min(data.score, max(cap, data.score // 2))
        return min(data.score, 10_000)
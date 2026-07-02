"""Progress service."""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import select
from sqlalchemy.dialects.mysql import insert as mysql_insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import UserProgress
from app.schemas.progress import ProgressUpsert


class ProgressService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_user_progress(self, user_id: str) -> list[UserProgress]:
        stmt = (
            select(UserProgress)
            .where(UserProgress.user_id == user_id)
            .order_by(UserProgress.last_seen_at.desc())
        )
        result = await self.db.execute(stmt)
        return result.scalars().all()

    async def get_lesson_progress(
        self, user_id: str, lesson_id: str
    ) -> UserProgress | None:
        stmt = select(UserProgress).where(
            UserProgress.user_id == user_id,
            UserProgress.lesson_id == lesson_id,
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def upsert_progress(
        self,
        user_id: str,
        data: ProgressUpsert,
    ) -> UserProgress:
        completed_at = (
            datetime.utcnow() if data.status == "completed" else None
        )

        stmt = mysql_insert(UserProgress).values(
            user_id=user_id,
            lesson_id=data.lesson_id,
            status=data.status,
            score=data.score,
            xp_earned=data.xp_earned,
            completed_at=completed_at,
            last_seen_at=datetime.utcnow(),
            mistake_summary=data.mistake_summary,
        )

        stmt = stmt.on_duplicate_key_update(
            status=stmt.inserted.status,
            score=stmt.inserted.score,
            xp_earned=UserProgress.xp_earned + stmt.inserted.xp_earned,
            completed_at=stmt.inserted.completed_at,
            last_seen_at=stmt.inserted.last_seen_at,
            mistake_summary=stmt.inserted.mistake_summary,
        )

        await self.db.execute(stmt)
        await self.db.commit()

        return await self.get_lesson_progress(user_id, data.lesson_id)  # type: ignore[return-value]

    async def commit(self) -> None:
        await self.db.commit()
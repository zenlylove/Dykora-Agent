"""Progress routes."""

from __future__ import annotations

from fastapi import APIRouter

from app.api.deps import CurrentUser, DB
from app.schemas.progress import ProgressPublic, ProgressUpsert
from app.services.progress_service import ProgressService

router = APIRouter(prefix="/progress", tags=["progress"])


@router.get("/me", response_model=list[ProgressPublic])
async def my_progress(user: CurrentUser, db: DB) -> list[ProgressPublic]:
    service = ProgressService(db)
    rows = await service.get_user_progress(user.id)
    return [ProgressPublic.model_validate(r) for r in rows]


@router.post("", response_model=ProgressPublic)
async def upsert(
    payload: ProgressUpsert, user: CurrentUser, db: DB
) -> ProgressPublic:
    service = ProgressService(db)
    row = await service.upsert_progress(user.id, payload)
    return ProgressPublic.model_validate(row)
"""Game routes."""

from __future__ import annotations

from fastapi import APIRouter, Query

from app.api.deps import CurrentUser, DB
from app.schemas.progress import (
    GameScoreSubmit,
    GameSessionPublic,
    GameStartRequest,
)
from app.services.game_service import GameService

router = APIRouter(prefix="/games", tags=["games"])


@router.post("/sessions", response_model=GameSessionPublic, status_code=201)
async def submit_score(
    payload: GameScoreSubmit, user: CurrentUser, db: DB
) -> GameSessionPublic:
    service = GameService(db)
    session = await service.submit_score(user.id, payload)
    return GameSessionPublic.model_validate(session)


@router.get("/sessions/me", response_model=list[GameSessionPublic])
async def list_my_sessions(
    user: CurrentUser,
    db: DB,
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
) -> list[GameSessionPublic]:
    service = GameService(db)
    rows = await service.list_sessions(user.id, limit=limit, offset=offset)
    return [GameSessionPublic.model_validate(r) for r in rows]


@router.post("/start", response_model=dict)
async def start_session(
    payload: GameStartRequest, user: CurrentUser
) -> dict:
    """Trả về metadata để FE render game; state thực do FE quản lý."""
    return {
        "game_type": payload.game_type,
        "lesson_id": payload.lesson_id,
        "user_id": user.id,
        "status": "started",
        "instructions": {
            "flashcard": "Hiển thị từ vựng, học viên lật thẻ để xem nghĩa + ví dụ.",
            "matching": "Ghép chữ Hán với pinyin và nghĩa.",
            "listening": "Phát audio, chọn nghĩa đúng.",
            "pinyin_typing": "Cho chữ Hán, gõ lại pinyin.",
            "ai_quiz_battle": "AI hỏi nhanh các câu quiz trong bài.",
        }.get(payload.game_type, ""),
    }
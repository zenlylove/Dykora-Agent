"""User routes: profile, stats, update."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.api.deps import CurrentUser, DB
from app.schemas.user import (
    ProfileUpdate,
    UserProfilePublic,
    UserPublic,
    UserStats,
    UserUpdate,
    UserWithProfile,
)
from app.services.user_service import UserService

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserWithProfile)
async def get_me(user: CurrentUser) -> UserWithProfile:
    return UserWithProfile(
        **UserPublic.model_validate(user).model_dump(),
        profile=user.profile,
    )


@router.patch("/me", response_model=UserPublic)
async def update_me(payload: UserUpdate, user: CurrentUser, db: DB) -> UserPublic:
    service = UserService(db)
    updated = await service.update_user(user, payload)
    return UserPublic.model_validate(updated)


@router.patch("/me/profile", response_model=UserProfilePublic)
async def update_profile(
    payload: ProfileUpdate,
    user: CurrentUser,
    db: DB,
) -> UserProfilePublic:
    if not user.profile:
        raise HTTPException(status_code=404, detail="Profile chưa được khởi tạo")
    service = UserService(db)
    updated = await service.update_profile(user.profile, payload)
    return UserProfilePublic.model_validate(updated)


@router.get("/me/stats", response_model=UserStats)
async def my_stats(user: CurrentUser, db: DB) -> UserStats:
    service = UserService(db)
    stats = await service.get_stats(user.id)
    return UserStats(**stats)
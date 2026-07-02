"""Auth routes: register, login, refresh, me."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select

from app.api.deps import CurrentUser, DB
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
)
from app.schemas.user import (
    TokenPair,
    TokenRefreshRequest,
    UserLogin,
    UserPublic,
    UserRegister,
    UserWithProfile,
)
from app.services.user_service import UserService

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=TokenPair, status_code=status.HTTP_201_CREATED)
async def register(payload: UserRegister, db: DB) -> TokenPair:
    service = UserService(db)
    try:
        user = await service.create_user(payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    access = create_access_token(user.id, {"email": user.email, "role": user.role})
    refresh = create_refresh_token(user.id)
    return TokenPair(
        access_token=access,
        refresh_token=refresh,
        expires_in=30 * 60,
    )


@router.post("/login", response_model=TokenPair)
async def login(payload: UserLogin, db: DB) -> TokenPair:
    service = UserService(db)
    user = await service.authenticate(payload.email, payload.password)
    if not user:
        raise HTTPException(status_code=401, detail="Email hoặc mật khẩu không đúng")

    access = create_access_token(user.id, {"email": user.email, "role": user.role})
    refresh = create_refresh_token(user.id)
    return TokenPair(
        access_token=access,
        refresh_token=refresh,
        expires_in=30 * 60,
    )


@router.post("/refresh", response_model=TokenPair)
async def refresh_token(payload: TokenRefreshRequest, db: DB) -> TokenPair:
    try:
        data = decode_token(payload.refresh_token)
    except ValueError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc

    if data.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Không phải refresh token")

    user_id = data.get("sub")
    service = UserService(db)
    user = await service.get_by_id(user_id)
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="User không hợp lệ")

    access = create_access_token(user.id, {"email": user.email, "role": user.role})
    new_refresh = create_refresh_token(user.id)
    return TokenPair(
        access_token=access,
        refresh_token=new_refresh,
        expires_in=30 * 60,
    )


@router.get("/me", response_model=UserWithProfile)
async def me(user: CurrentUser) -> UserWithProfile:
    return UserWithProfile(
        **UserPublic.model_validate(user).model_dump(),
        profile=user.profile,
    )
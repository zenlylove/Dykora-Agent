"""API v1 router aggregation."""

from fastapi import APIRouter

from app.api.v1 import agent, auth, games, lessons, progress, users

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(lessons.router)
api_router.include_router(progress.router)
api_router.include_router(games.router)
api_router.include_router(agent.router)

__all__ = ["api_router"]
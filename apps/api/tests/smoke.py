"""Test smoke: kiểm tra app load được không (không cần MySQL)."""

from __future__ import annotations

import os

os.environ.setdefault("OPENAI_API_KEY", "test")
os.environ.setdefault("JWT_SECRET_KEY", "x" * 32)

# Bypass engine creation: chỉ check import graph
def test_imports() -> None:
    from app.core.config import settings
    from app.core.security import (
        create_access_token,
        create_refresh_token,
        hash_password,
        verify_password,
    )
    from app.db.base import Base, UUIDPKMixin, TimestampMixin
    from app.db.models import (
        User,
        UserProfile,
        Lesson,
        Vocabulary,
        GrammarPoint,
        Quiz,
        UserProgress,
        GameSession,
        AgentThread,
        AgentMessage,
        AgentToolCall,
        AgentMemory,
    )
    from app.agent.prompts import SYSTEM_PROMPT, WELCOME_PROMPT
    from app.agent.tools import ALL_TOOLS
    from app.agent.graph import build_graph, get_graph, run_chat, stream_chat

    print("✅ All imports successful")
    print(f"   - Tools: {len(ALL_TOOLS)} tools")
    print(f"   - SYSTEM_PROMPT length: {len(SYSTEM_PROMPT)} chars")
    print(f"   - Models: {len([User, UserProfile, Lesson, Vocabulary, GrammarPoint, Quiz, UserProgress, GameSession, AgentThread, AgentMessage, AgentToolCall, AgentMemory])} models")
    print(f"   - Database URL uses mysql+asyncmy: {settings.database_url.startswith('mysql+asyncmy')}")

    # Test password hash
    h = hash_password("hello123")
    assert h != "hello123"
    assert verify_password("hello123", h)
    print(f"   - Password hash roundtrip works")

    # Test JWT
    access = create_access_token("user-123")
    refresh = create_refresh_token("user-123")
    assert access and refresh
    print(f"   - JWT tokens created")

    print("\n🎉 Smoke test passed!")


def test_app_loads() -> None:
    """Test FastAPI app có load được không."""
    from app.main import app
    routes = [r.path for r in app.routes if hasattr(r, "path")]
    api_routes = [r for r in routes if "/api/v1/" in r]
    print(f"✅ App loaded with {len(routes)} routes, {len(api_routes)} API routes")
    expected = [
        "/api/v1/auth/register",
        "/api/v1/auth/login",
        "/api/v1/auth/refresh",
        "/api/v1/auth/me",
        "/api/v1/users/me",
        "/api/v1/users/me/profile",
        "/api/v1/users/me/stats",
        "/api/v1/lessons",
        "/api/v1/progress/me",
        "/api/v1/games/sessions",
        "/api/v1/games/sessions/me",
        "/api/v1/agent/threads",
        "/api/v1/agent/memories",
        "/api/v1/agent/chat",
        "/api/v1/agent/chat/stream",
        "/health",
    ]
    missing = [p for p in expected if p not in routes]
    if missing:
        print(f"❌ Missing routes: {missing}")
        raise AssertionError(f"Missing routes: {missing}")
    print(f"✅ All {len(expected)} expected routes present")


if __name__ == "__main__":
    test_imports()
    test_app_loads()
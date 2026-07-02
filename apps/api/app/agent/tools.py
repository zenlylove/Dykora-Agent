"""LangGraph agent tools (đọc/ghi MySQL).

Mỗi tool là một async function được wrap bằng @tool từ LangChain.
Agent chỉ có thể gọi những tool này — không được query SQL tuỳ ý.
"""

from __future__ import annotations

import json
from datetime import datetime
from typing import Any

from langchain_core.tools import tool
from sqlalchemy import select
from sqlalchemy.dialects.mysql import insert as mysql_insert
from sqlalchemy.orm import selectinload

from app.db.models import (
    AgentMemory,
    GameSession,
    Lesson,
    User,
    UserProfile,
    UserProgress,
    Vocabulary,
)
from app.db.session import AsyncSessionLocal


# ---------- Helpers ----------


def _serialize(model: Any) -> dict[str, Any]:
    return {
        col.name: (
            getattr(model, col.name).isoformat()
            if isinstance(getattr(model, col.name), datetime)
            else getattr(model, col.name)
        )
        for col in model.__table__.columns
    }


def _format_memories(memories: list[AgentMemory]) -> str:
    if not memories:
        return "Chưa có memory nào."
    return "\n".join(
        f"- [{m.memory_type}] (imp={m.importance}) {m.content}" for m in memories
    )


def _format_lessons(lessons: list[Lesson]) -> str:
    if not lessons:
        return "Không tìm thấy bài học."
    lines = []
    for l in lessons:
        lines.append(
            f"- [{l.id}] {l.title} (level={l.level}, slug={l.slug}, "
            f"published={l.is_published}, order={l.order_index})"
        )
    return "\n".join(lines)


# ---------- User / Profile ----------


@tool
async def get_user_profile(user_id: str) -> str:
    """Lấy thông tin profile của học viên (level, XP, streak, preferences).

    Args:
        user_id: UUID của học viên.
    """
    async with AsyncSessionLocal() as db:
        stmt = (
            select(User)
            .where(User.id == user_id)
            .options(selectinload(User.profile))
        )
        user = (await db.execute(stmt)).scalar_one_or_none()
        if not user:
            return f"Không tìm thấy user_id={user_id}"

        profile = user.profile
        return json.dumps(
            {
                "id": user.id,
                "email": user.email,
                "display_name": user.display_name,
                "role": user.role,
                "profile": (
                    {
                        "chinese_level": profile.chinese_level,
                        "xp": profile.xp,
                        "streak_days": profile.streak_days,
                        "last_study_date": (
                            profile.last_study_date.isoformat()
                            if profile.last_study_date
                            else None
                        ),
                        "daily_goal_minutes": profile.daily_goal_minutes,
                        "preferences": profile.preferences or {},
                    }
                    if profile
                    else None
                ),
            },
            ensure_ascii=False,
        )


# ---------- Lesson / RAG ----------


@tool
async def list_lessons(level: str | None = None, limit: int = 20) -> str:
    """Liệt kê bài học, có thể lọc theo level (hsk1/hsk2/...).

    Args:
        level: filter theo level, ví dụ 'hsk1', 'beginner'. None = tất cả.
        limit: số lượng tối đa (mặc định 20).
    """
    async with AsyncSessionLocal() as db:
        stmt = select(Lesson).where(Lesson.is_published == True)  # noqa: E712
        if level:
            stmt = stmt.where(Lesson.level == level)
        stmt = stmt.order_by(Lesson.level, Lesson.order_index).limit(limit)
        lessons = (await db.execute(stmt)).scalars().all()
        return _format_lessons(lessons)


@tool
async def search_lesson_context(lesson_id: str, question: str = "") -> str:
    """Tìm context trong một bài học (từ vựng, ngữ pháp, nội dung) theo câu hỏi.

    Args:
        lesson_id: UUID của bài học.
        question: câu hỏi / keyword để filter (optional).
    """
    async with AsyncSessionLocal() as db:
        stmt = (
            select(Lesson)
            .where(Lesson.id == lesson_id)
            .options(
                selectinload(Lesson.vocabularies),
                selectinload(Lesson.grammar_points),
                selectinload(Lesson.quizzes),
            )
        )
        lesson = (await db.execute(stmt)).scalar_one_or_none()
        if not lesson:
            return f"Không tìm thấy lesson_id={lesson_id}"

        q = (question or "").lower().strip()

        lines: list[str] = [
            f"# {lesson.title}",
            f"Level: {lesson.level} | Topic: {lesson.topic or '-'}",
            "",
        ]
        if lesson.description:
            lines += ["## Mô tả", lesson.description, ""]
        if lesson.content and (not q or q in lesson.content.lower()):
            lines += ["## Nội dung", lesson.content, ""]

        if lesson.vocabularies:
            lines.append("## Từ vựng")
            for v in lesson.vocabularies:
                text = f"{v.hanzi} | {v.pinyin} | {v.meaning_vi}"
                if q and q not in text.lower():
                    continue
                lines.append(f"- {v.hanzi} ({v.pinyin}) — {v.meaning_vi}")
                if v.example_cn:
                    lines.append(f"    例: {v.example_cn} ({v.example_pinyin}) — {v.example_vi}")
            lines.append("")

        if lesson.grammar_points:
            lines.append("## Ngữ pháp")
            for g in lesson.grammar_points:
                text = f"{g.title} {g.explanation_vi}"
                if q and q not in text.lower():
                    continue
                lines.append(f"### {g.title}")
                if g.pattern:
                    lines.append(f"Cấu trúc: `{g.pattern}`")
                lines.append(g.explanation_vi)
                if g.examples:
                    for ex in g.examples[:3]:
                        if isinstance(ex, dict):
                            lines.append(
                                f"- {ex.get('cn','')} ({ex.get('pinyin','')}) — {ex.get('vi','')}"
                            )
            lines.append("")

        if lesson.quizzes:
            lines.append("## Quiz có sẵn")
            for quiz in lesson.quizzes[:5]:
                lines.append(f"- [{quiz.type}/{quiz.difficulty}] {quiz.question}")

        return "\n".join(lines).strip() or "Không có nội dung phù hợp."


# ---------- Memory ----------


@tool
async def get_user_memories(user_id: str, memory_type: str | None = None, limit: int = 10) -> str:
    """Lấy memory (preference, mistake, level, goal, note) của học viên để cá nhân hoá.

    Args:
        user_id: UUID học viên.
        memory_type: lọc theo loại (mistake, preference, goal...). None = tất cả.
        limit: số lượng tối đa (mặc định 10).
    """
    async with AsyncSessionLocal() as db:
        stmt = (
            select(AgentMemory)
            .where(AgentMemory.user_id == user_id)
            .order_by(AgentMemory.importance.desc(), AgentMemory.updated_at.desc())
            .limit(limit)
        )
        if memory_type:
            stmt = stmt.where(AgentMemory.memory_type == memory_type)
        rows = (await db.execute(stmt)).scalars().all()
        return _format_memories(list(rows))


@tool
async def save_user_memory(
    user_id: str,
    memory_type: str,
    content: str,
    importance: int = 1,
) -> str:
    """Lưu memory dài hạn về học viên: lỗi sai thường gặp, mục tiêu, sở thích.

    Args:
        user_id: UUID học viên.
        memory_type: một trong: 'preference', 'mistake', 'level', 'goal', 'note'.
        content: nội dung memory (tiếng Việt).
        importance: 1 (bình thường) đến 5 (rất quan trọng).
    """
    if memory_type not in {"preference", "mistake", "level", "goal", "note"}:
        return f"memory_type không hợp lệ: {memory_type}"

    importance = max(1, min(5, importance))

    async with AsyncSessionLocal() as db:
        memory = AgentMemory(
            user_id=user_id,
            memory_type=memory_type,
            content=content,
            meta=None,
            importance=importance,
        )
        db.add(memory)
        await db.commit()

    return f"Đã lưu memory [{memory_type}]: {content}"


# ---------- Progress / Game ----------


@tool
async def save_progress(
    user_id: str,
    lesson_id: str,
    score: float = 0,
    xp_earned: int = 0,
    status: str = "completed",
) -> str:
    """Lưu tiến độ học bài và cộng XP vào profile.

    Args:
        user_id: UUID học viên.
        lesson_id: UUID bài học.
        score: điểm 0-100.
        xp_earned: XP nhận được (sẽ cộng dồn vào profile).
        status: 'not_started' | 'in_progress' | 'completed'.
    """
    if status not in {"not_started", "in_progress", "completed"}:
        return f"status không hợp lệ: {status}"

    score = max(0.0, min(100.0, float(score)))
    xp_earned = max(0, int(xp_earned))
    completed_at = datetime.utcnow() if status == "completed" else None

    async with AsyncSessionLocal() as db:
        stmt = mysql_insert(UserProgress).values(
            user_id=user_id,
            lesson_id=lesson_id,
            status=status,
            score=score,
            xp_earned=xp_earned,
            completed_at=completed_at,
            last_seen_at=datetime.utcnow(),
            mistake_summary=None,
        )
        stmt = stmt.on_duplicate_key_update(
            status=stmt.inserted.status,
            score=stmt.inserted.score,
            xp_earned=UserProgress.xp_earned + stmt.inserted.xp_earned,
            completed_at=stmt.inserted.completed_at,
            last_seen_at=stmt.inserted.last_seen_at,
        )
        await db.execute(stmt)

        if xp_earned > 0:
            profile_stmt = select(UserProfile).where(UserProfile.user_id == user_id)
            profile = (await db.execute(profile_stmt)).scalar_one_or_none()
            if profile:
                profile.xp = max(0, profile.xp + xp_earned)
                profile.last_study_date = datetime.utcnow().date()

        await db.commit()

    return f"Đã lưu progress: lesson={lesson_id}, score={score}, +{xp_earned} XP"


@tool
async def save_game_score(
    user_id: str,
    game_type: str,
    score: int,
    correct_count: int = 0,
    wrong_count: int = 0,
    xp_earned: int = 0,
    lesson_id: str | None = None,
    duration_seconds: int | None = None,
) -> str:
    """Lưu kết quả 1 phiên chơi game (flashcard, matching, listening, ...).

    Args:
        user_id: UUID học viên.
        game_type: 'flashcard'|'matching'|'listening'|'pinyin_typing'|'ai_quiz_battle'.
        score: điểm game.
        correct_count: số câu đúng.
        wrong_count: số câu sai.
        xp_earned: XP nhận được.
        lesson_id: bài học liên quan (optional).
        duration_seconds: thời gian chơi (giây).
    """
    valid = {"flashcard", "matching", "listening", "pinyin_typing", "ai_quiz_battle"}
    if game_type not in valid:
        return f"game_type không hợp lệ: {game_type}"

    score = max(0, min(10_000, int(score)))

    async with AsyncSessionLocal() as db:
        session = GameSession(
            user_id=user_id,
            lesson_id=lesson_id,
            game_type=game_type,
            score=score,
            correct_count=correct_count,
            wrong_count=wrong_count,
            xp_earned=xp_earned,
            duration_seconds=duration_seconds,
            payload=None,
        )
        db.add(session)

        if xp_earned > 0:
            profile_stmt = select(UserProfile).where(UserProfile.user_id == user_id)
            profile = (await db.execute(profile_stmt)).scalar_one_or_none()
            if profile:
                profile.xp = max(0, profile.xp + xp_earned)
                profile.last_study_date = datetime.utcnow().date()

        await db.commit()

    return f"Đã lưu game session: type={game_type}, score={score}, +{xp_earned} XP"


# ---------- Quiz Generator ----------


@tool
async def generate_quiz(
    lesson_id: str,
    num_questions: int = 5,
    difficulty: str = "easy",
) -> str:
    """Lấy N câu quiz có sẵn trong bài học để hỏi học viên.

    Args:
        lesson_id: UUID bài học.
        num_questions: số câu cần lấy.
        difficulty: 'easy'|'medium'|'hard'.
    """
    if difficulty not in {"easy", "medium", "hard"}:
        difficulty = "easy"

    async with AsyncSessionLocal() as db:
        stmt = (
            select(Lesson)
            .where(Lesson.id == lesson_id)
            .options(
                selectinload(Lesson.vocabularies),
                selectinload(Lesson.quizzes),
            )
        )
        lesson = (await db.execute(stmt)).scalar_one_or_none()
        if not lesson:
            return f"Không tìm thấy lesson_id={lesson_id}"

        quizzes = [q for q in lesson.quizzes if q.difficulty == difficulty][:num_questions]

        if not quizzes and lesson.vocabularies:
            out = []
            for v in lesson.vocabularies[:num_questions]:
                out.append(
                    {
                        "type": "multiple_choice",
                        "question": f"Từ '{v.hanzi}' ({v.pinyin}) nghĩa là gì?",
                        "options": _build_vocab_options(lesson.vocabularies, v),
                        "correct_answer": v.meaning_vi,
                        "explanation": f"{v.hanzi} = {v.pinyin} = {v.meaning_vi}",
                    }
                )
            return json.dumps(out, ensure_ascii=False)

        return json.dumps(
            [
                {
                    "id": q.id,
                    "type": q.type,
                    "question": q.question,
                    "options": q.options,
                    "correct_answer": q.correct_answer,
                    "explanation": q.explanation,
                    "difficulty": q.difficulty,
                }
                for q in quizzes
            ],
            ensure_ascii=False,
        )


def _build_vocab_options(vocabularies: list[Vocabulary], target: Vocabulary) -> list[str]:
    others = [v.meaning_vi for v in vocabularies if v.id != target.id]
    distractors = others[:3]
    if len(distractors) < 3:
        distractors += ["Xin chào", "Tạm biệt", "Cảm ơn"][: 3 - len(distractors)]
    options = distractors + [target.meaning_vi]
    import random as _r
    _r.shuffle(options)
    return options


# Public list cho graph
ALL_TOOLS = [
    get_user_profile,
    list_lessons,
    search_lesson_context,
    get_user_memories,
    save_user_memory,
    save_progress,
    save_game_score,
    generate_quiz,
]
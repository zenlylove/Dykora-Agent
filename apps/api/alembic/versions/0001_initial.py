"""initial schema: users, profiles, lessons, vocab, grammar, quizzes, progress, games, agent

Revision ID: 0001_initial
Revises:
Create Date: 2026-06-30 00:00:00
"""

from __future__ import annotations

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import mysql

revision: str = "0001_initial"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # --- Charset/Collation an toàn cho tiếng Trung ---
    # SET cho session, không phải ALTER DATABASE (cần quyền DB-wide)

    # --- users ---
    op.create_table(
        "users",
        sa.Column("id", mysql.CHAR(36), primary_key=True),
        sa.Column("email", sa.String(255), nullable=False),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("display_name", sa.String(100), nullable=True),
        sa.Column("avatar_url", sa.String(1024), nullable=True),
        sa.Column(
            "role",
            mysql.ENUM("student", "admin", name="user_role"),
            nullable=False,
            server_default="student",
        ),
        sa.Column("is_active", sa.Boolean, nullable=False, server_default=sa.text("1")),
        sa.Column("last_login_at", sa.DateTime, nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime,
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP"),
        ),
        sa.Column(
            "updated_at",
            sa.DateTime,
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP"),
        ),
        mysql_engine="InnoDB",
        mysql_charset="utf8mb4",
        mysql_collate="utf8mb4_0900_ai_ci",
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)

    # --- user_profiles ---
    op.create_table(
        "user_profiles",
        sa.Column("id", mysql.CHAR(36), primary_key=True),
        sa.Column("user_id", mysql.CHAR(36), nullable=False),
        sa.Column(
            "chinese_level",
            mysql.ENUM(
                "beginner", "hsk1", "hsk2", "hsk3", "hsk4", "hsk5", "hsk6",
                name="chinese_level",
            ),
            nullable=False,
            server_default="beginner",
        ),
        sa.Column("xp", sa.Integer, nullable=False, server_default="0"),
        sa.Column("streak_days", sa.Integer, nullable=False, server_default="0"),
        sa.Column("last_study_date", sa.Date, nullable=True),
        sa.Column("daily_goal_minutes", sa.Integer, nullable=False, server_default="15"),
        sa.Column("preferences", mysql.JSON, nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime,
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP"),
        ),
        sa.Column(
            "updated_at",
            sa.DateTime,
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP"),
        ),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.UniqueConstraint("user_id", name="uq_user_profiles_user_id"),
        mysql_engine="InnoDB",
        mysql_charset="utf8mb4",
        mysql_collate="utf8mb4_0900_ai_ci",
    )
    op.create_index("ix_user_profiles_user_id", "user_profiles", ["user_id"], unique=True)

    # --- lessons ---
    op.create_table(
        "lessons",
        sa.Column("id", mysql.CHAR(36), primary_key=True),
        sa.Column("title", sa.String(255), nullable=False),
        sa.Column("slug", sa.String(255), nullable=False),
        sa.Column(
            "level",
            mysql.ENUM(
                "beginner", "hsk1", "hsk2", "hsk3", "hsk4", "hsk5", "hsk6",
                name="lesson_level",
            ),
            nullable=False,
        ),
        sa.Column("topic", sa.String(100), nullable=True),
        sa.Column("description", sa.Text, nullable=True),
        sa.Column("content", sa.Text().with_variant(mysql.LONGTEXT(), "mysql"), nullable=True),
        sa.Column("order_index", sa.Integer, nullable=False, server_default="0"),
        sa.Column("is_published", sa.Boolean, nullable=False, server_default=sa.text("0")),
        sa.Column(
            "created_at",
            sa.DateTime,
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP"),
        ),
        sa.Column(
            "updated_at",
            sa.DateTime,
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP"),
        ),
        sa.UniqueConstraint("slug", name="uq_lessons_slug"),
        mysql_engine="InnoDB",
        mysql_charset="utf8mb4",
        mysql_collate="utf8mb4_0900_ai_ci",
    )
    op.create_index("ix_lessons_level", "lessons", ["level"])
    op.create_index("ix_lessons_order_index", "lessons", ["order_index"])
    op.create_index("ix_lessons_slug", "lessons", ["slug"], unique=True)

    # --- vocabularies ---
    op.create_table(
        "vocabularies",
        sa.Column("id", mysql.CHAR(36), primary_key=True),
        sa.Column("lesson_id", mysql.CHAR(36), nullable=False),
        sa.Column("hanzi", sa.String(100), nullable=False),
        sa.Column("pinyin", sa.String(255), nullable=False),
        sa.Column("meaning_vi", sa.Text, nullable=False),
        sa.Column("example_cn", sa.Text, nullable=True),
        sa.Column("example_pinyin", sa.Text, nullable=True),
        sa.Column("example_vi", sa.Text, nullable=True),
        sa.Column("audio_url", sa.String(1024), nullable=True),
        sa.Column("order_index", sa.Integer, nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(["lesson_id"], ["lessons.id"], ondelete="CASCADE"),
        mysql_engine="InnoDB",
        mysql_charset="utf8mb4",
        mysql_collate="utf8mb4_0900_ai_ci",
    )
    op.create_index("ix_vocabularies_lesson_id", "vocabularies", ["lesson_id"])

    # --- grammar_points ---
    op.create_table(
        "grammar_points",
        sa.Column("id", mysql.CHAR(36), primary_key=True),
        sa.Column("lesson_id", mysql.CHAR(36), nullable=False),
        sa.Column("title", sa.String(255), nullable=False),
        sa.Column("pattern", sa.String(255), nullable=True),
        sa.Column("explanation_vi", sa.Text, nullable=False),
        sa.Column("examples", mysql.JSON, nullable=True),
        sa.Column("order_index", sa.Integer, nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(["lesson_id"], ["lessons.id"], ondelete="CASCADE"),
        mysql_engine="InnoDB",
        mysql_charset="utf8mb4",
        mysql_collate="utf8mb4_0900_ai_ci",
    )
    op.create_index("ix_grammar_points_lesson_id", "grammar_points", ["lesson_id"])

    # --- quizzes ---
    op.create_table(
        "quizzes",
        sa.Column("id", mysql.CHAR(36), primary_key=True),
        sa.Column("lesson_id", mysql.CHAR(36), nullable=False),
        sa.Column(
            "type",
            mysql.ENUM(
                "multiple_choice", "typing", "matching", "listening",
                name="quiz_type",
            ),
            nullable=False,
        ),
        sa.Column("question", sa.Text, nullable=False),
        sa.Column("options", mysql.JSON, nullable=True),
        sa.Column("correct_answer", mysql.JSON, nullable=False),
        sa.Column("explanation", sa.Text, nullable=True),
        sa.Column(
            "difficulty",
            mysql.ENUM("easy", "medium", "hard", name="quiz_difficulty"),
            nullable=False,
            server_default="easy",
        ),
        sa.ForeignKeyConstraint(["lesson_id"], ["lessons.id"], ondelete="CASCADE"),
        mysql_engine="InnoDB",
        mysql_charset="utf8mb4",
        mysql_collate="utf8mb4_0900_ai_ci",
    )
    op.create_index("ix_quizzes_lesson_id", "quizzes", ["lesson_id"])

    # --- user_progress ---
    op.create_table(
        "user_progress",
        sa.Column("id", mysql.CHAR(36), primary_key=True),
        sa.Column("user_id", mysql.CHAR(36), nullable=False),
        sa.Column("lesson_id", mysql.CHAR(36), nullable=False),
        sa.Column(
            "status",
            mysql.ENUM(
                "not_started", "in_progress", "completed",
                name="progress_status",
            ),
            nullable=False,
            server_default="not_started",
        ),
        sa.Column("score", sa.Numeric(5, 2), nullable=False, server_default="0"),
        sa.Column("xp_earned", sa.Integer, nullable=False, server_default="0"),
        sa.Column("completed_at", sa.DateTime, nullable=True),
        sa.Column("last_seen_at", sa.DateTime, nullable=False, server_default=sa.text("CURRENT_TIMESTAMP")),
        sa.Column("mistake_summary", mysql.JSON, nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["lesson_id"], ["lessons.id"], ondelete="CASCADE"),
        sa.UniqueConstraint("user_id", "lesson_id", name="uq_user_lesson"),
        mysql_engine="InnoDB",
        mysql_charset="utf8mb4",
        mysql_collate="utf8mb4_0900_ai_ci",
    )
    op.create_index("ix_user_progress_user_id", "user_progress", ["user_id"])

    # --- game_sessions ---
    op.create_table(
        "game_sessions",
        sa.Column("id", mysql.CHAR(36), primary_key=True),
        sa.Column("user_id", mysql.CHAR(36), nullable=False),
        sa.Column("lesson_id", mysql.CHAR(36), nullable=True),
        sa.Column(
            "game_type",
            mysql.ENUM(
                "flashcard", "matching", "listening", "pinyin_typing", "ai_quiz_battle",
                name="game_type",
            ),
            nullable=False,
        ),
        sa.Column("score", sa.Integer, nullable=False, server_default="0"),
        sa.Column("correct_count", sa.Integer, nullable=False, server_default="0"),
        sa.Column("wrong_count", sa.Integer, nullable=False, server_default="0"),
        sa.Column("xp_earned", sa.Integer, nullable=False, server_default="0"),
        sa.Column("duration_seconds", sa.Integer, nullable=True),
        sa.Column("payload", mysql.JSON, nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime,
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP"),
        ),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["lesson_id"], ["lessons.id"], ondelete="SET NULL"),
        mysql_engine="InnoDB",
        mysql_charset="utf8mb4",
        mysql_collate="utf8mb4_0900_ai_ci",
    )
    op.create_index("ix_game_sessions_user_id", "game_sessions", ["user_id"])
    op.create_index("ix_game_sessions_game_type", "game_sessions", ["game_type"])
    op.create_index("ix_game_sessions_created_at", "game_sessions", ["created_at"])

    # --- agent_threads ---
    op.create_table(
        "agent_threads",
        sa.Column("id", mysql.CHAR(36), primary_key=True),
        sa.Column("user_id", mysql.CHAR(36), nullable=False),
        sa.Column("lesson_id", mysql.CHAR(36), nullable=True),
        sa.Column("title", sa.String(255), nullable=True),
        sa.Column(
            "status",
            mysql.ENUM("active", "archived", name="thread_status"),
            nullable=False,
            server_default="active",
        ),
        sa.Column(
            "created_at",
            sa.DateTime,
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP"),
        ),
        sa.Column(
            "updated_at",
            sa.DateTime,
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP"),
        ),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["lesson_id"], ["lessons.id"], ondelete="SET NULL"),
        mysql_engine="InnoDB",
        mysql_charset="utf8mb4",
        mysql_collate="utf8mb4_0900_ai_ci",
    )
    op.create_index("ix_agent_threads_user_id", "agent_threads", ["user_id"])
    op.create_index("idx_agent_threads_user_updated", "agent_threads", ["user_id", "updated_at"])

    # --- agent_messages ---
    op.create_table(
        "agent_messages",
        sa.Column("id", mysql.CHAR(36), primary_key=True),
        sa.Column("thread_id", mysql.CHAR(36), nullable=False),
        sa.Column(
            "role",
            mysql.ENUM("system", "user", "assistant", "tool", name="message_role"),
            nullable=False,
        ),
        sa.Column("content", sa.Text().with_variant(mysql.LONGTEXT(), "mysql"), nullable=False),
        sa.Column("metadata", mysql.JSON, nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime,
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP"),
        ),
        sa.ForeignKeyConstraint(["thread_id"], ["agent_threads.id"], ondelete="CASCADE"),
        mysql_engine="InnoDB",
        mysql_charset="utf8mb4",
        mysql_collate="utf8mb4_0900_ai_ci",
    )
    op.create_index("idx_agent_messages_thread_created", "agent_messages", ["thread_id", "created_at"])

    # --- agent_tool_calls ---
    op.create_table(
        "agent_tool_calls",
        sa.Column("id", mysql.CHAR(36), primary_key=True),
        sa.Column("thread_id", mysql.CHAR(36), nullable=False),
        sa.Column("message_id", mysql.CHAR(36), nullable=True),
        sa.Column("tool_name", sa.String(100), nullable=False),
        sa.Column("input", mysql.JSON, nullable=True),
        sa.Column("output", mysql.JSON, nullable=True),
        sa.Column(
            "status",
            mysql.ENUM("success", "error", name="tool_call_status"),
            nullable=False,
            server_default="success",
        ),
        sa.Column("error_message", sa.Text, nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime,
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP"),
        ),
        sa.ForeignKeyConstraint(["thread_id"], ["agent_threads.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["message_id"], ["agent_messages.id"], ondelete="SET NULL"),
        mysql_engine="InnoDB",
        mysql_charset="utf8mb4",
        mysql_collate="utf8mb4_0900_ai_ci",
    )
    op.create_index("ix_agent_tool_calls_thread_id", "agent_tool_calls", ["thread_id"])
    op.create_index("ix_agent_tool_calls_tool_name", "agent_tool_calls", ["tool_name"])

    # --- agent_memories ---
    op.create_table(
        "agent_memories",
        sa.Column("id", mysql.CHAR(36), primary_key=True),
        sa.Column("user_id", mysql.CHAR(36), nullable=False),
        sa.Column(
            "memory_type",
            mysql.ENUM("preference", "mistake", "level", "goal", "note", name="memory_type"),
            nullable=False,
        ),
        sa.Column("content", sa.Text, nullable=False),
        sa.Column("metadata", mysql.JSON, nullable=True),
        sa.Column("importance", sa.Integer, nullable=False, server_default="1"),
        sa.Column(
            "created_at",
            sa.DateTime,
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP"),
        ),
        sa.Column(
            "updated_at",
            sa.DateTime,
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP"),
        ),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        mysql_engine="InnoDB",
        mysql_charset="utf8mb4",
        mysql_collate="utf8mb4_0900_ai_ci",
    )
    op.create_index("ix_agent_memories_user_id", "agent_memories", ["user_id"])
    op.create_index("idx_memories_user_type", "agent_memories", ["user_id", "memory_type"])


def downgrade() -> None:
    op.drop_table("agent_memories")
    op.drop_table("agent_tool_calls")
    op.drop_table("agent_messages")
    op.drop_table("agent_threads")
    op.drop_table("game_sessions")
    op.drop_table("user_progress")
    op.drop_table("quizzes")
    op.drop_table("grammar_points")
    op.drop_table("vocabularies")
    op.drop_table("lessons")
    op.drop_table("user_profiles")
    op.drop_table("users")
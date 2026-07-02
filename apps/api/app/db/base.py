"""SQLAlchemy declarative base with common mixins."""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import DateTime, func
from sqlalchemy.dialects.mysql import CHAR
from sqlalchemy.orm import DeclarativeBase, Mapped, declared_attr, mapped_column


def uuid_str() -> str:
    """Generate a lowercase UUID4 string, suitable for CHAR(36) PK."""
    return str(uuid.uuid4())


class Base(DeclarativeBase):
    """Declarative base for all ORM models."""

    @declared_attr.directive
    def __tablename__(cls) -> str:  # noqa: N805
        return cls.__name__.lower()


class UUIDPKMixin:
    """CHAR(36) primary key using UUID4."""

    id: Mapped[str] = mapped_column(CHAR(36), primary_key=True, default=uuid_str)


class TimestampMixin:
    """created_at / updated_at timestamps."""

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=False),
        server_default=func.current_timestamp(),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=False),
        server_default=func.current_timestamp(),
        onupdate=func.current_timestamp(),
        nullable=False,
    )


class JSONDictMixin:
    """Marker mixin; concrete JSON columns are declared per-model."""


__all__ = ["Base", "UUIDPKMixin", "TimestampMixin", "uuid_str"]


def to_dict(model: Any, exclude: set[str] | None = None) -> dict[str, Any]:
    """Serialize an ORM model to a dict (best-effort, no relations)."""
    exclude = exclude or set()
    return {
        col.name: getattr(model, col.name)
        for col in model.__table__.columns
        if col.name not in exclude
    }
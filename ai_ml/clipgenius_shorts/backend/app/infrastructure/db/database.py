"""Async SQLAlchemy engine and session factory.

Uses ``postgresql+asyncpg`` as the async driver.  The session factory is
configured with ``expire_on_commit=False`` so that objects remain usable
after a commit without triggering lazy-loads.
"""

from typing import AsyncGenerator

from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase

from ...core.config import settings

# ── Async engine ─────────────────────────────────────────────────
engine = create_async_engine(
    settings.async_database_url,
    echo=settings.DEBUG,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20,
)

# ── Session factory ──────────────────────────────────────────────
AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


class Base(DeclarativeBase):
    """Declarative base class for all ORM models."""

    pass


async def get_async_session() -> AsyncGenerator[AsyncSession, None]:
    """Yield an async database session.

    This is a raw session generator; prefer using the ``get_db``
    dependency from ``app.api.deps`` which adds commit/rollback logic.
    """
    async with AsyncSessionLocal() as session:
        yield session

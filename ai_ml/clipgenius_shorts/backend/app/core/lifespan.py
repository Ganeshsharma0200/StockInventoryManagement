"""Application lifespan manager for startup and shutdown events."""

from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI

from ..infrastructure.db.database import engine


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Handle application startup and shutdown.

    On startup:
        - Log that the application is starting.
    On shutdown:
        - Dispose of the async database engine to release connections.
    """
    # ── Startup ──────────────────────────────────────────────────
    print(f"[START] Starting {app.title} ...")
    yield
    # ── Shutdown ─────────────────────────────────────────────────
    print("[STOP] Shutting down ...")
    await engine.dispose()

"""FastAPI application entry point.

Creates the FastAPI app instance, configures CORS middleware,
mounts all API routers, and provides a health check endpoint.

Run with::

    uvicorn app.main:app --reload
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api.router import api_router
from .core.config import settings
from .core.lifespan import lifespan

app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="AI Shorts Generator – automatically create viral short-form clips from long videos.",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ── CORS Middleware ──────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:3000",
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Mount routers ────────────────────────────────────────────────
app.include_router(api_router)


# ── Health check ─────────────────────────────────────────────────
@app.get("/health", tags=["Health"])
async def health_check() -> dict[str, str]:
    """Basic health check endpoint.

    Returns:
        Simple JSON indicating the service is running.
    """
    return {"status": "healthy", "service": settings.APP_NAME}

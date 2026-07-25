"""
MadyAI Backend — FastAPI entry-point.

Run with:
    python main.py
or:
    uvicorn main:app --host 127.0.0.1 --port 8000 --reload
"""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.routes import router as rest_router
from api.websocket import router as ws_router
from config import settings
from memory.database import conversation_store

# ------------------------------------------------------------------
# Logging
# ------------------------------------------------------------------
logging.basicConfig(
    level=settings.LOG_LEVEL.upper(),
    format="%(asctime)s | %(levelname)-8s | %(name)s — %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger(__name__)


# ------------------------------------------------------------------
# Lifespan (startup / shutdown)
# ------------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    # ---- startup ----
    logger.info("🚀 %s v%s starting on %s:%s",
                settings.APP_NAME, settings.VERSION,
                settings.HOST, settings.PORT)
    logger.info("   Ollama host : %s", settings.OLLAMA_HOST)
    logger.info("   LLM model   : %s", settings.OLLAMA_MODEL)
    logger.info("   Database    : %s", settings.DATABASE_PATH)

    yield  # app is running

    # ---- shutdown ----
    conversation_store.close()
    logger.info("👋 %s shut down cleanly.", settings.APP_NAME)


# ------------------------------------------------------------------
# Application
# ------------------------------------------------------------------
app = FastAPI(
    title=f"{settings.APP_NAME} Backend",
    version=settings.VERSION,
    lifespan=lifespan,
)

# CORS — allow everything for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(ws_router)
app.include_router(rest_router)


# ------------------------------------------------------------------
# Direct execution
# ------------------------------------------------------------------
if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        log_level=settings.LOG_LEVEL,
        reload=True,
    )

"""
MadyAI — REST API routes (health, status, conversation history).
"""

from __future__ import annotations

import logging
from typing import Any, Dict, List

from fastapi import APIRouter, HTTPException

from config import settings
from llm.router import llm_router
from memory.database import conversation_store

logger = logging.getLogger(__name__)
router = APIRouter()


# ------------------------------------------------------------------
# Health & status
# ------------------------------------------------------------------
@router.get("/health")
async def health() -> Dict[str, Any]:
    """Liveness probe — also reports Ollama reachability."""
    ollama_ok = await llm_router.check_connection()
    return {
        "status": "ok",
        "version": settings.VERSION,
        "ollama_connected": ollama_ok,
        "model": settings.OLLAMA_MODEL,
    }


@router.get("/api/status")
async def status() -> Dict[str, Any]:
    """Return Ollama connection status and configured model."""
    connected = await llm_router.check_connection()
    return {
        "ollama_connected": connected,
        "model": settings.OLLAMA_MODEL,
    }


# ------------------------------------------------------------------
# Conversations
# ------------------------------------------------------------------
@router.get("/api/conversations")
async def list_conversations() -> List[Dict[str, Any]]:
    """Return the most recent conversations."""
    return conversation_store.get_recent_conversations(limit=20)


@router.get("/api/conversations/{conversation_id}")
async def get_conversation(conversation_id: str) -> Dict[str, Any]:
    """Return all messages for a specific conversation."""
    messages = conversation_store.get_history(
        conversation_id, limit=settings.MAX_CONVERSATION_HISTORY
    )
    if not messages:
        raise HTTPException(
            status_code=404,
            detail=f"Conversation {conversation_id} not found or empty.",
        )
    return {
        "conversation_id": conversation_id,
        "messages": messages,
    }

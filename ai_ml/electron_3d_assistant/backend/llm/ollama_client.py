"""
MadyAI — Thin async wrapper around the Ollama Python client.
"""

from __future__ import annotations

import logging
from typing import List

from ollama import AsyncClient

from config import settings

logger = logging.getLogger(__name__)


def get_client() -> AsyncClient:
    """Return an ``AsyncClient`` pointed at the configured Ollama host."""
    return AsyncClient(host=settings.OLLAMA_HOST)


async def list_models() -> List[str]:
    """Return a list of locally-available model names.

    Returns an empty list when Ollama is unreachable.
    """
    try:
        client = get_client()
        response = await client.list()
        return [m.model for m in response.models]
    except Exception as exc:
        logger.warning("Failed to list Ollama models: %s", exc)
        return []


async def pull_model(model_name: str) -> bool:
    """Pull *model_name* from the Ollama registry.

    Returns ``True`` on success, ``False`` on failure.
    """
    try:
        client = get_client()
        await client.pull(model_name)
        logger.info("Successfully pulled model: %s", model_name)
        return True
    except Exception as exc:
        logger.error("Failed to pull model %s: %s", model_name, exc)
        return False

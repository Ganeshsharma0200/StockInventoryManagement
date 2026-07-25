"""
MadyAI — LLM router: streaming chat, emotion detection, connection checks.
"""

from __future__ import annotations

import logging
from typing import AsyncGenerator, Dict, List, Optional

import httpx

from config import settings
from llm.ollama_client import get_client, list_models

logger = logging.getLogger(__name__)

# ----- keyword → emotion mapping (checked in order) --------------------
_EMOTION_KEYWORDS: Dict[str, List[str]] = {
    "excited": [
        "awesome", "amazing", "fantastic", "incredible", "wow",
        "brilliant", "excellent", "superb", "lets go", "let's go",
    ],
    "happy": [
        "happy", "great", "good", "love", "nice", "thank",
        "wonderful", "glad", "pleasure", "welcome", "yay", "haha",
        "bilkul", "accha",
    ],
    "sad": [
        "sorry", "sad", "unfortunately", "regret", "apolog",
        "cannot", "can't", "unable", "fail",
    ],
    "thinking": [
        "hmm", "let me think", "consider", "perhaps", "maybe",
        "interesting", "wonder", "analyze", "analyse",
    ],
}


class LLMRouter:
    """High-level interface to the LLM (Ollama)."""

    def __init__(self) -> None:
        self._default_model: str = settings.OLLAMA_MODEL

    # ------------------------------------------------------------------
    # Streaming chat
    # ------------------------------------------------------------------
    async def stream_chat(
        self,
        messages: List[Dict[str, str]],
        model: Optional[str] = None,
    ) -> AsyncGenerator[str, None]:
        """Yield content chunks as they arrive from Ollama."""
        model = model or self._default_model
        client = get_client()

        try:
            stream = await client.chat(
                model=model,
                messages=messages,
                stream=True,
            )
            async for chunk in stream:
                # Ollama Python lib returns objects with attribute access
                content = getattr(
                    getattr(chunk, "message", None), "content", ""
                ) or ""
                if content:
                    yield content
        except (httpx.ConnectError, ConnectionError, OSError) as exc:
            logger.error("Ollama unreachable during stream_chat: %s", exc)
            yield (
                "Oops yaar! 😅 Mujhe Ollama se connect nahi ho pa raha. "
                "Please check ki Ollama chal raha hai ya nahi "
                "(`ollama serve` run karo). 🙏"
            )
        except Exception as exc:
            logger.error("stream_chat error: %s", exc)
            yield f"⚠️ Arrey sorry! Kuch toh gadbad ho gayi — {exc}"

    # ------------------------------------------------------------------
    # Non-streaming chat
    # ------------------------------------------------------------------
    async def chat(
        self,
        messages: List[Dict[str, str]],
        model: Optional[str] = None,
    ) -> str:
        """Send messages and return the full response as a single string."""
        model = model or self._default_model
        client = get_client()

        try:
            response = await client.chat(model=model, messages=messages)
            # Ollama Python lib returns objects with attribute access
            return response.message.content
        except (httpx.ConnectError, ConnectionError, OSError) as exc:
            logger.error("Ollama unreachable during chat: %s", exc)
            return (
                "Oops yaar! 😅 Mujhe Ollama se connect nahi ho pa raha. "
                "Please check ki Ollama chal raha hai ya nahi. 🙏"
            )
        except Exception as exc:
            logger.error("chat error: %s", exc)
            return f"⚠️ Arrey sorry! Kuch toh gadbad ho gayi — {exc}"

    # ------------------------------------------------------------------
    # Health
    # ------------------------------------------------------------------
    async def check_connection(self) -> bool:
        """Return ``True`` if Ollama is reachable and responds."""
        models = await list_models()
        return len(models) > 0

    # ------------------------------------------------------------------
    # Emotion detection (keyword-based, fast, no LLM call)
    # ------------------------------------------------------------------
    @staticmethod
    def detect_emotion(text: str) -> str:
        """Return a simple emotion label based on keyword matching."""
        lower = text.lower()
        for emotion, keywords in _EMOTION_KEYWORDS.items():
            for kw in keywords:
                if kw in lower:
                    return emotion
        return "neutral"


# --------------- Singleton ---------------
llm_router = LLMRouter()

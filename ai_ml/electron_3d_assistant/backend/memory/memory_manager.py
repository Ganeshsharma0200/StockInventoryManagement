"""
MadyAI — Memory manager: bridges the LLM with conversation storage.
"""

from __future__ import annotations

import logging
from typing import Any, Dict, List

from llm.prompts import SYSTEM_PROMPT
from memory.database import ConversationStore, conversation_store

logger = logging.getLogger(__name__)


class MemoryManager:
    """Provides a high-level API that the WebSocket handler uses to
    manage sessions and build the message list sent to the LLM."""

    def __init__(self, store: ConversationStore | None = None) -> None:
        self._store = store or conversation_store

    # ------------------------------------------------------------------
    # Session helpers
    # ------------------------------------------------------------------
    def create_session(self, title: str = "New Chat") -> str:
        """Create a new conversation session and return its ID."""
        session_id = self._store.create_conversation(title=title)
        logger.info("New session created: %s", session_id)
        return session_id

    def save_message(self, session_id: str, role: str, content: str) -> None:
        """Persist a single message to the database."""
        self._store.add_message(session_id, role, content)

    def get_context(
        self, session_id: str, limit: int = 20
    ) -> List[Dict[str, Any]]:
        """Return the most recent messages for *session_id*."""
        return self._store.get_history(session_id, limit=limit)

    # ------------------------------------------------------------------
    # LLM message builder
    # ------------------------------------------------------------------
    def build_messages(
        self,
        session_id: str,
        *,
        history_limit: int = 20,
    ) -> List[Dict[str, str]]:
        """Build the full ``messages`` list that gets sent to the LLM.

        Structure:
            1. System prompt
            2. Recent conversation history (from DB — already contains
               the latest user message because ``save_message`` is
               called before this method).
        """
        messages: List[Dict[str, str]] = [
            {"role": "system", "content": SYSTEM_PROMPT},
        ]

        history = self.get_context(session_id, limit=history_limit)
        for msg in history:
            messages.append({"role": msg["role"], "content": msg["content"]})

        return messages


# --------------- Singleton ---------------
memory_manager = MemoryManager()

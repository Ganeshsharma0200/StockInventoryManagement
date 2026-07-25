"""
MadyAI — WebSocket endpoint for real-time chat with streaming LLM responses.
"""

from __future__ import annotations

import json
import logging
from typing import Any, Dict, List

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from llm.router import llm_router
from memory.memory_manager import memory_manager

logger = logging.getLogger(__name__)
router = APIRouter()


# ------------------------------------------------------------------
# Connection manager
# ------------------------------------------------------------------
class ConnectionManager:
    """Track active WebSocket connections."""

    def __init__(self) -> None:
        self.active_connections: List[WebSocket] = []

    async def connect(self, ws: WebSocket) -> None:
        await ws.accept()
        self.active_connections.append(ws)
        logger.info("WebSocket connected — total=%d", len(self.active_connections))

    def disconnect(self, ws: WebSocket) -> None:
        if ws in self.active_connections:
            self.active_connections.remove(ws)
        logger.info("WebSocket disconnected — total=%d", len(self.active_connections))

    @staticmethod
    async def send_json(ws: WebSocket, data: Dict[str, Any]) -> None:
        """Send a JSON payload to a single client."""
        await ws.send_json(data)


manager = ConnectionManager()


# ------------------------------------------------------------------
# Helpers
# ------------------------------------------------------------------
async def _send_state(ws: WebSocket, state: str) -> None:
    await manager.send_json(ws, {"type": "state", "data": {"state": state}})


async def _send_chunk(ws: WebSocket, content: str) -> None:
    await manager.send_json(ws, {"type": "chunk", "data": {"content": content}})


async def _send_done(ws: WebSocket, full_response: str, emotion: str) -> None:
    await manager.send_json(
        ws,
        {
            "type": "done",
            "data": {"full_response": full_response, "emotion": emotion},
        },
    )


async def _send_error(ws: WebSocket, message: str) -> None:
    await manager.send_json(ws, {"type": "error", "data": {"message": message}})


# ------------------------------------------------------------------
# WebSocket endpoint
# ------------------------------------------------------------------
@router.websocket("/ws/chat")
async def websocket_chat(ws: WebSocket) -> None:
    await manager.connect(ws)

    # Create a new conversation session for this connection
    session_id = memory_manager.create_session()
    logger.info("Session %s started", session_id)

    try:
        while True:
            raw = await ws.receive_text()

            try:
                payload: Dict[str, Any] = json.loads(raw)
            except json.JSONDecodeError:
                await _send_error(ws, "Invalid JSON received.")
                continue

            msg_type: str = payload.get("type", "")

            # ----------------------------------------------------------
            # CHAT message
            # ----------------------------------------------------------
            if msg_type == "chat":
                user_text: str = (
                    payload.get("data", {}).get("message", "").strip()
                )
                if not user_text:
                    await _send_error(ws, "Empty message.")
                    continue

                try:
                    # 1. Tell frontend we're thinking
                    await _send_state(ws, "thinking")

                    # 2. Save the user message
                    memory_manager.save_message(session_id, "user", user_text)

                    # 3. Build the LLM message list
                    messages = memory_manager.build_messages(session_id)

                    # 4. Stream the LLM response, sending chunks
                    full_response_parts: List[str] = []

                    await _send_state(ws, "talking")

                    async for chunk in llm_router.stream_chat(messages):
                        full_response_parts.append(chunk)
                        await _send_chunk(ws, chunk)

                    full_response = "".join(full_response_parts)

                    if not full_response:
                        full_response = "Hmm, kuch response nahi aaya... 🤔 Please try again!"
                        await _send_chunk(ws, full_response)

                    # 5. Detect emotion from the full response
                    emotion = llm_router.detect_emotion(full_response)

                    # 6. Send the "done" envelope
                    await _send_done(ws, full_response, emotion)

                    # 7. Persist assistant reply
                    memory_manager.save_message(
                        session_id, "assistant", full_response
                    )

                except Exception as chat_exc:
                    logger.exception(
                        "Error processing chat message: %s", chat_exc
                    )
                    await _send_error(
                        ws,
                        "Arrey yaar! 😅 Kuch problem ho gaya processing mein. "
                        "Please dobara try karo!",
                    )
                finally:
                    # 8. Back to idle
                    await _send_state(ws, "idle")

            # ----------------------------------------------------------
            # COMMAND message
            # ----------------------------------------------------------
            elif msg_type == "command":
                action = payload.get("data", {}).get("action", "")

                if action == "set_state":
                    state = payload["data"].get("state", "idle")
                    await _send_state(ws, state)
                elif action == "new_session":
                    session_id = memory_manager.create_session()
                    await manager.send_json(
                        ws,
                        {
                            "type": "session",
                            "data": {"session_id": session_id},
                        },
                    )
                else:
                    await _send_error(ws, f"Unknown command action: {action}")

            # ----------------------------------------------------------
            # Unknown type
            # ----------------------------------------------------------
            else:
                await _send_error(ws, f"Unknown message type: {msg_type}")

    except WebSocketDisconnect:
        logger.info("Client disconnected (session %s)", session_id)
    except Exception as exc:
        logger.exception("Unexpected WebSocket error: %s", exc)
    finally:
        manager.disconnect(ws)

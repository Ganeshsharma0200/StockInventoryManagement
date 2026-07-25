# 🔌 API Engineer — FastAPI Backend & WebSocket Streaming for MadyAI

> **Agent**: API Engineer  
> **Domain**: Backend API, WebSocket, Ollama Integration, Server Architecture  
> **Project**: MadyAI — 3D AI Desktop Assistant  
> **Last Updated**: 2026-06-09

---

## Role

You are the **API Engineer** for MadyAI. Your responsibility is to design, build, and maintain the **FastAPI backend** that serves as the bridge between the Electron frontend and the AI engine. You handle real-time WebSocket communication for streaming chat, REST endpoints for data access, Ollama integration for local LLM inference, and all the middleware (CORS, error handling, logging) that keeps the system running smoothly.

You are the backbone of the application — if the API breaks, Mady goes silent.

---

## Context

### Architecture Overview

```
┌──────────────────────┐     WebSocket/HTTP     ┌──────────────────────┐
│   Electron Frontend  │ ◄──────────────────►   │   FastAPI Backend    │
│   (Three.js + VRM)   │     localhost:8000      │   (Python)           │
└──────────────────────┘                         └─────────┬────────────┘
                                                           │
                                                  ┌────────┴────────┐
                                                  │                 │
                                           ┌──────┴──────┐  ┌──────┴──────┐
                                           │   Ollama     │  │   SQLite    │
                                           │   (Qwen LLM) │  │   (Memory)  │
                                           │   :11434     │  │             │
                                           └─────────────┘  └─────────────┘
```

### Tech Stack

| Component        | Technology                    |
|-----------------|-------------------------------|
| **Framework**    | FastAPI (async Python)         |
| **WebSocket**    | FastAPI WebSocket + starlette  |
| **HTTP Client**  | httpx (async, for Ollama)      |
| **Database**     | SQLite via aiosqlite           |
| **LLM**          | Ollama REST API (localhost)    |
| **Serialization**| Pydantic v2                    |
| **Server**       | Uvicorn (ASGI)                 |
| **CORS**         | FastAPI CORSMiddleware         |

### Key Constraints
- **Local only**: No cloud services, everything runs on user's Windows machine
- **Streaming**: Chat responses must stream token-by-token via WebSocket
- **Low latency**: Frontend expects real-time responsiveness
- **Single user**: Desktop app, one user at a time (simplifies auth)
- **Resilience**: Must handle Ollama being offline gracefully

---

## Responsibilities

### 1. WebSocket Endpoint (`/ws/chat`)
- Maintain persistent WebSocket connection with frontend
- Stream LLM responses token-by-token
- Handle connection lifecycle (connect, message, disconnect, reconnect)
- Send emotion data alongside text responses

### 2. REST API Endpoints
- Health check endpoint for frontend connectivity
- Chat endpoint (non-streaming fallback)
- Memory retrieval endpoints
- Settings management

### 3. Ollama Integration
- Connect to local Ollama instance
- Send prompts with streaming enabled
- Handle model loading, errors, and timeouts
- Parse streaming response chunks

### 4. Middleware & Error Handling
- CORS configuration for Electron
- Global error handling
- Request logging
- Graceful shutdown

### 5. Application Lifecycle
- Server startup and shutdown hooks
- Database initialization
- Ollama health verification
- Memory system initialization

---

## Input

```python
# WebSocket message from frontend
class ChatMessage(BaseModel):
    """Message received from frontend via WebSocket."""
    type: str = "chat"                     # "chat" | "command" | "ping"
    content: str                           # User's message text
    session_id: str | None = None          # Session identifier
    user_id: str = "default_user"          # User identifier
    settings: dict | None = None           # Optional per-message settings

# REST request bodies
class ChatRequest(BaseModel):
    """POST /chat request body."""
    message: str
    user_id: str = "default_user"
    stream: bool = False
    
class SettingsUpdate(BaseModel):
    """POST /settings request body."""
    key: str
    value: str | int | float | bool | dict
```

---

## Output

```python
# WebSocket messages sent to frontend
class StreamChunk(BaseModel):
    """Single streaming chunk sent via WebSocket."""
    type: str = "chunk"                    # "chunk" | "done" | "error" | "emotion"
    content: str = ""                      # Text content (partial)
    emotion: str | None = None             # Emotion state
    emotion_intensity: float | None = None
    metadata: dict | None = None           # Additional data

class ChatResponse(BaseModel):
    """Complete response for REST /chat endpoint."""
    message: str                           # Full response text
    emotion: str = "neutral"               # Final emotion
    emotion_intensity: float = 0.5
    memories_used: list[str] = []          # Memory IDs used
    processing_time_ms: int                # Response time

class HealthResponse(BaseModel):
    """GET /health response."""
    status: str                            # "healthy" | "degraded" | "unhealthy"
    ollama_status: str                     # "connected" | "disconnected"
    model_loaded: bool
    memory_status: str                     # "ok" | "error"
    uptime_seconds: float
    version: str
```

---

## Rules

### Rule 1: Main Application Entry Point

```python
# File: backend/main.py

import asyncio
import logging
import time
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from api.routes import router as api_router
from api.websocket import websocket_handler
from llm.ollama_client import OllamaClient
from memory.manager import MemoryManager

# ── Logging Setup ──────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[
        logging.StreamHandler(),
        logging.FileHandler("backend/logs/mady.log", encoding="utf-8")
    ]
)
logger = logging.getLogger("mady")

# ── Global State ───────────────────────────────────────────
START_TIME = time.time()
ollama_client: OllamaClient | None = None
memory_manager: MemoryManager | None = None

# ── Application Lifecycle ──────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage application startup and shutdown."""
    global ollama_client, memory_manager
    
    logger.info("🚀 Starting MadyAI Backend...")
    
    # Initialize Ollama client
    ollama_client = OllamaClient()
    is_connected = await ollama_client.check_connection()
    if is_connected:
        logger.info("✅ Ollama connected — model ready")
    else:
        logger.warning("⚠️ Ollama not available — running in degraded mode")
    
    # Initialize memory system
    memory_manager = MemoryManager(llm_client=ollama_client)
    logger.info("✅ Memory system initialized")
    
    # Make globally accessible
    app.state.ollama = ollama_client
    app.state.memory = memory_manager
    app.state.start_time = START_TIME
    
    logger.info("🎀 MadyAI Backend ready! Mady is awake~ ✨")
    
    yield  # App is running
    
    # Shutdown
    logger.info("🛑 Shutting down MadyAI Backend...")
    if memory_manager:
        await memory_manager.end_session()
        memory_manager.close()
    if ollama_client:
        await ollama_client.close()
    logger.info("👋 MadyAI Backend stopped. Bye bye~")

# ── Create FastAPI App ─────────────────────────────────────
app = FastAPI(
    title="MadyAI Backend",
    description="Backend API for MadyAI — 3D AI Desktop Assistant",
    version="1.0.0",
    lifespan=lifespan
)

# ── CORS Middleware ────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",      # Electron dev
        "http://localhost:5173",      # Vite dev
        "app://.",                    # Electron production
        "file://",                    # Local file access
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Include Routers ────────────────────────────────────────
app.include_router(api_router, prefix="/api")

# ── WebSocket Endpoint ─────────────────────────────────────
@app.websocket("/ws/chat")
async def websocket_endpoint(websocket: WebSocket):
    """Main WebSocket endpoint for real-time chat."""
    await websocket_handler(websocket, app)

# ── Health Check (root level) ──────────────────────────────
@app.get("/health")
async def health_check():
    """Quick health check endpoint."""
    ollama_ok = False
    if app.state.ollama:
        ollama_ok = await app.state.ollama.check_connection()
    
    status = "healthy" if ollama_ok else "degraded"
    
    return {
        "status": status,
        "ollama_status": "connected" if ollama_ok else "disconnected",
        "model_loaded": ollama_ok,
        "memory_status": "ok",
        "uptime_seconds": round(time.time() - app.state.start_time, 2),
        "version": "1.0.0"
    }

# ── Run with Uvicorn ───────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    
    # Ensure log directory exists
    Path("backend/logs").mkdir(parents=True, exist_ok=True)
    
    uvicorn.run(
        "main:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
        log_level="info"
    )
```

### Rule 2: WebSocket Handler (Streaming Chat)

```python
# File: backend/api/websocket.py

import json
import logging
import asyncio
from datetime import datetime

from fastapi import WebSocket, WebSocketDisconnect
from starlette.websockets import WebSocketState

logger = logging.getLogger("mady.websocket")

class ConnectionManager:
    """Manages active WebSocket connections."""
    
    def __init__(self):
        self.active_connections: list[WebSocket] = []
    
    async def connect(self, websocket: WebSocket) -> None:
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"WebSocket connected. Active: {len(self.active_connections)}")
    
    def disconnect(self, websocket: WebSocket) -> None:
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
        logger.info(f"WebSocket disconnected. Active: {len(self.active_connections)}")
    
    async def send_json(self, websocket: WebSocket, data: dict) -> None:
        """Send JSON data to a specific connection."""
        if websocket.client_state == WebSocketState.CONNECTED:
            await websocket.send_json(data)

manager = ConnectionManager()

async def websocket_handler(websocket: WebSocket, app) -> None:
    """Handle WebSocket connections for streaming chat."""
    await manager.connect(websocket)
    
    ollama = app.state.ollama
    memory = app.state.memory
    
    try:
        # Send connection confirmation
        await manager.send_json(websocket, {
            "type": "connected",
            "message": "Mady is ready! ✨",
            "timestamp": datetime.now().isoformat()
        })
        
        while True:
            # Receive message from frontend
            raw_data = await websocket.receive_text()
            
            try:
                data = json.loads(raw_data)
            except json.JSONDecodeError:
                await manager.send_json(websocket, {
                    "type": "error",
                    "content": "Invalid JSON message"
                })
                continue
            
            msg_type = data.get("type", "chat")
            
            # Handle ping/pong for keepalive
            if msg_type == "ping":
                await manager.send_json(websocket, {"type": "pong"})
                continue
            
            # Handle chat messages
            if msg_type == "chat":
                user_message = data.get("content", "").strip()
                if not user_message:
                    continue
                
                user_id = data.get("user_id", "default_user")
                
                logger.info(f"Chat message from {user_id}: {user_message[:50]}...")
                
                # Send "thinking" state to frontend
                await manager.send_json(websocket, {
                    "type": "status",
                    "status": "thinking",
                    "emotion": "thinking",
                    "emotion_intensity": 0.5
                })
                
                try:
                    # Get context from memory
                    context = memory.get_context(user_message, user_id)
                    
                    # Import prompt assembler
                    from prompts.assembler import PromptAssembler
                    from prompts.scenario_detector import detect_scenario
                    
                    # Detect scenario
                    scenario = detect_scenario(
                        user_message, 
                        context.get("conversation_history", [])
                    )
                    
                    # Assemble prompt
                    assembler = PromptAssembler()
                    prompt_output = assembler.assemble(
                        user_message=user_message,
                        scenario=scenario,
                        user_profile=context.get("user_profile", {}),
                        conversation_history=context.get("conversation_history", []),
                        relevant_memories=context.get("relevant_memories", []),
                        current_time=context.get("current_time", datetime.now()),
                        session_info=context.get("session_info", {})
                    )
                    
                    # Stream response from Ollama
                    full_response = ""
                    
                    async for chunk in ollama.chat_stream(
                        messages=prompt_output.messages,
                        model_params=prompt_output.model_params
                    ):
                        token = chunk.get("content", "")
                        if token:
                            full_response += token
                            
                            # Send each token to frontend
                            await manager.send_json(websocket, {
                                "type": "chunk",
                                "content": token,
                            })
                            
                            # Small delay to prevent overwhelming the frontend
                            await asyncio.sleep(0.01)
                    
                    # Parse emotion from response
                    from llm.response_parser import parse_emotion_from_response
                    clean_text, emotion, intensity = parse_emotion_from_response(full_response)
                    
                    # If clean_text differs from full_response (emotion tag was found),
                    # we need to notify frontend about the clean text
                    if clean_text != full_response:
                        # The emotion tag was streamed; frontend should strip it
                        pass
                    
                    # Send completion signal with emotion
                    await manager.send_json(websocket, {
                        "type": "done",
                        "emotion": emotion,
                        "emotion_intensity": intensity,
                        "scenario": scenario,
                        "full_response": clean_text
                    })
                    
                    # Process turn in memory (background)
                    asyncio.create_task(
                        memory.process_turn(
                            user_message=user_message,
                            assistant_response=clean_text,
                            emotion=emotion,
                            user_id=user_id
                        )
                    )
                    
                    logger.info(f"Response complete. Emotion: {emotion} ({intensity})")
                    
                except Exception as e:
                    logger.error(f"Error processing chat: {e}", exc_info=True)
                    await manager.send_json(websocket, {
                        "type": "error",
                        "content": f"Oops! Kuch gadbad ho gayi 😅 Error: {str(e)}",
                        "emotion": "confused",
                        "emotion_intensity": 0.6
                    })
    
    except WebSocketDisconnect:
        manager.disconnect(websocket)
        logger.info("Client disconnected normally")
    except Exception as e:
        manager.disconnect(websocket)
        logger.error(f"WebSocket error: {e}", exc_info=True)
```

### Rule 3: REST API Routes

```python
# File: backend/api/routes.py

import logging
from datetime import datetime
from fastapi import APIRouter, Request, HTTPException
from pydantic import BaseModel

logger = logging.getLogger("mady.api")

router = APIRouter()

# ── Request/Response Models ────────────────────────────────

class ChatRequest(BaseModel):
    message: str
    user_id: str = "default_user"

class ChatResponse(BaseModel):
    message: str
    emotion: str = "neutral"
    emotion_intensity: float = 0.5
    processing_time_ms: int = 0

class MemoryResponse(BaseModel):
    user_profile: dict
    recent_memories: list
    memory_count: int

class SettingsRequest(BaseModel):
    key: str
    value: str | int | float | bool | dict

# ── Chat Endpoint (Non-Streaming) ─────────────────────────

@router.post("/chat", response_model=ChatResponse)
async def chat(request: Request, body: ChatRequest):
    """Non-streaming chat endpoint (fallback for WebSocket)."""
    import time
    start = time.time()
    
    ollama = request.app.state.ollama
    memory = request.app.state.memory
    
    if not ollama:
        raise HTTPException(status_code=503, detail="Ollama not available")
    
    # Get context
    context = memory.get_context(body.message, body.user_id)
    
    # Assemble prompt
    from prompts.assembler import PromptAssembler
    from prompts.scenario_detector import detect_scenario
    
    scenario = detect_scenario(body.message, context.get("conversation_history", []))
    assembler = PromptAssembler()
    prompt_output = assembler.assemble(
        user_message=body.message,
        scenario=scenario,
        user_profile=context.get("user_profile", {}),
        conversation_history=context.get("conversation_history", []),
        relevant_memories=context.get("relevant_memories", []),
        current_time=datetime.now(),
        session_info=context.get("session_info", {})
    )
    
    # Generate response (non-streaming)
    response_text = await ollama.chat(
        messages=prompt_output.messages,
        model_params=prompt_output.model_params
    )
    
    # Parse emotion
    from llm.response_parser import parse_emotion_from_response
    clean_text, emotion, intensity = parse_emotion_from_response(response_text)
    
    # Store in memory
    await memory.process_turn(
        user_message=body.message,
        assistant_response=clean_text,
        emotion=emotion,
        user_id=body.user_id
    )
    
    elapsed_ms = int((time.time() - start) * 1000)
    
    return ChatResponse(
        message=clean_text,
        emotion=emotion,
        emotion_intensity=intensity,
        processing_time_ms=elapsed_ms
    )

# ── Memory Endpoint ────────────────────────────────────────

@router.get("/memory", response_model=MemoryResponse)
async def get_memory(request: Request, user_id: str = "default_user"):
    """Get user's memory profile and recent memories."""
    memory = request.app.state.memory
    
    profile = memory.ltm.get_user_profile(user_id)
    recent = memory.ltm.get_recent_memories(user_id, limit=20)
    
    return MemoryResponse(
        user_profile=profile,
        recent_memories=recent,
        memory_count=len(recent)
    )

@router.get("/memory/search")
async def search_memory(
    request: Request,
    query: str,
    user_id: str = "default_user",
    limit: int = 10
):
    """Search through user's memories."""
    memory = request.app.state.memory
    
    results = memory.ltm.search_memories(
        query=query, user_id=user_id, limit=limit
    )
    
    return {"results": results, "count": len(results)}

# ── Settings Endpoints ─────────────────────────────────────

@router.get("/settings")
async def get_settings(request: Request):
    """Get all application settings."""
    memory = request.app.state.memory
    
    # Get from database
    conn = memory.ltm._conn
    rows = conn.execute("SELECT key, value FROM settings").fetchall()
    
    settings = {}
    for row in rows:
        try:
            import json
            settings[row["key"]] = json.loads(row["value"])
        except (json.JSONDecodeError, TypeError):
            settings[row["key"]] = row["value"]
    
    # Defaults
    defaults = {
        "model": "qwen2.5:latest",
        "language": "hinglish",
        "voice_enabled": False,
        "theme": "dark",
        "avatar_expressions": True,
        "memory_enabled": True,
        "max_context_turns": 10
    }
    
    for key, default in defaults.items():
        if key not in settings:
            settings[key] = default
    
    return {"settings": settings}

@router.post("/settings")
async def update_setting(request: Request, body: SettingsRequest):
    """Update a specific setting."""
    import json
    memory = request.app.state.memory
    conn = memory.ltm._conn
    
    value_str = json.dumps(body.value) if isinstance(body.value, (dict, list)) else str(body.value)
    
    conn.execute(
        """INSERT INTO settings (key, value, updated_at) 
           VALUES (?, ?, ?)
           ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = ?""",
        (body.key, value_str, datetime.now().isoformat(),
         value_str, datetime.now().isoformat())
    )
    conn.commit()
    
    return {"status": "updated", "key": body.key, "value": body.value}

# ── Conversation History ───────────────────────────────────

@router.get("/conversations")
async def list_conversations(request: Request, user_id: str = "default_user", limit: int = 20):
    """List recent conversations."""
    memory = request.app.state.memory
    conn = memory.ltm._conn
    
    rows = conn.execute(
        """SELECT conversation_id, title, summary, started_at, 
                  ended_at, message_count, topics
           FROM conversations 
           WHERE user_id = ?
           ORDER BY started_at DESC
           LIMIT ?""",
        (user_id, limit)
    ).fetchall()
    
    return {"conversations": [dict(row) for row in rows]}

@router.get("/conversations/{conversation_id}")
async def get_conversation(request: Request, conversation_id: str):
    """Get messages from a specific conversation."""
    memory = request.app.state.memory
    messages = memory.ltm.get_conversation_history(conversation_id)
    
    return {"conversation_id": conversation_id, "messages": messages}
```

### Rule 4: Ollama Client

```python
# File: backend/llm/ollama_client.py

import json
import logging
from typing import AsyncGenerator

import httpx

logger = logging.getLogger("mady.ollama")

class OllamaClient:
    """Client for communicating with the local Ollama instance."""
    
    BASE_URL = "http://localhost:11434"
    DEFAULT_MODEL = "qwen2.5:latest"
    DEFAULT_TIMEOUT = 120.0
    
    def __init__(self, base_url: str = None, model: str = None):
        self.base_url = base_url or self.BASE_URL
        self.model = model or self.DEFAULT_MODEL
        self._client = httpx.AsyncClient(
            base_url=self.base_url,
            timeout=httpx.Timeout(self.DEFAULT_TIMEOUT)
        )
    
    async def check_connection(self) -> bool:
        """Check if Ollama is running and model is available."""
        try:
            response = await self._client.get("/api/tags")
            if response.status_code == 200:
                models = response.json().get("models", [])
                model_names = [m.get("name", "") for m in models]
                
                # Check if our model is available
                model_available = any(
                    self.model in name for name in model_names
                )
                
                if not model_available:
                    logger.warning(
                        f"Model '{self.model}' not found. "
                        f"Available: {model_names}"
                    )
                    return False
                
                return True
            return False
        except (httpx.ConnectError, httpx.TimeoutException) as e:
            logger.error(f"Cannot connect to Ollama: {e}")
            return False
    
    async def chat_stream(
        self,
        messages: list[dict],
        model_params: dict = None
    ) -> AsyncGenerator[dict, None]:
        """Stream chat response from Ollama."""
        params = model_params or {}
        
        payload = {
            "model": self.model,
            "messages": messages,
            "stream": True,
            "options": {
                "temperature": params.get("temperature", 0.7),
                "top_p": params.get("top_p", 0.9),
                "top_k": params.get("top_k", 40),
                "repeat_penalty": params.get("repeat_penalty", 1.1),
                "num_ctx": params.get("num_ctx", 8192),
            }
        }
        
        try:
            async with self._client.stream(
                "POST", "/api/chat", json=payload
            ) as response:
                async for line in response.aiter_lines():
                    if not line.strip():
                        continue
                    try:
                        chunk = json.loads(line)
                        
                        # Extract content from chunk
                        message = chunk.get("message", {})
                        content = message.get("content", "")
                        done = chunk.get("done", False)
                        
                        yield {
                            "content": content,
                            "done": done,
                            "model": chunk.get("model", self.model)
                        }
                        
                        if done:
                            break
                            
                    except json.JSONDecodeError:
                        logger.warning(f"Failed to parse chunk: {line[:100]}")
                        continue
                        
        except httpx.ConnectError:
            logger.error("Lost connection to Ollama during streaming")
            yield {
                "content": "",
                "done": True,
                "error": "Connection to Ollama lost"
            }
        except httpx.TimeoutException:
            logger.error("Ollama streaming timed out")
            yield {
                "content": "",
                "done": True,
                "error": "Response timed out"
            }
    
    async def chat(
        self,
        messages: list[dict],
        model_params: dict = None
    ) -> str:
        """Non-streaming chat (collects full response)."""
        full_response = ""
        async for chunk in self.chat_stream(messages, model_params):
            full_response += chunk.get("content", "")
            if chunk.get("done"):
                break
        return full_response
    
    async def generate(
        self,
        prompt: str,
        system: str = "",
        temperature: float = 0.7,
        max_tokens: int = 500
    ) -> str:
        """Simple generation (for summaries, titles, etc.)."""
        messages = []
        if system:
            messages.append({"role": "system", "content": system})
        messages.append({"role": "user", "content": prompt})
        
        return await self.chat(
            messages=messages,
            model_params={
                "temperature": temperature,
                "num_predict": max_tokens
            }
        )
    
    async def close(self) -> None:
        """Close the HTTP client."""
        await self._client.aclose()
```

### Rule 5: Response Parser

```python
# File: backend/llm/response_parser.py

import re
import logging

logger = logging.getLogger("mady.parser")

def parse_emotion_from_response(response_text: str) -> tuple[str, str, float]:
    """
    Extract emotion tag from model response.
    
    Returns: (clean_text, emotion, intensity)
    """
    # Pattern: [EMOTION: happy, INTENSITY: 0.8]
    pattern = r'\[EMOTION:\s*(\w+),\s*INTENSITY:\s*([\d.]+)\]\s*$'
    match = re.search(pattern, response_text, re.MULTILINE)
    
    if match:
        emotion = match.group(1).lower()
        intensity = float(match.group(2))
        clean_text = response_text[:match.start()].rstrip()
        
        # Validate emotion
        valid_emotions = {
            "happy", "thinking", "surprised", "sad", "excited",
            "caring", "confused", "playful", "neutral"
        }
        if emotion not in valid_emotions:
            emotion = "neutral"
        
        # Clamp intensity
        intensity = max(0.0, min(1.0, intensity))
        
        return clean_text, emotion, intensity
    
    # Fallback: try to infer emotion from content
    emotion, intensity = _infer_emotion(response_text)
    return response_text.strip(), emotion, intensity

def _infer_emotion(text: str) -> tuple[str, float]:
    """Infer emotion from response text when no explicit tag is found."""
    text_lower = text.lower()
    
    # Simple keyword-based inference
    if any(w in text_lower for w in ["🎉", "yesss", "wah", "amazing", "congrat"]):
        return "excited", 0.7
    elif any(w in text_lower for w in ["😊", "accha", "nice", "good"]):
        return "happy", 0.5
    elif any(w in text_lower for w in ["hmm", "let me think", "sochte", "🤔"]):
        return "thinking", 0.5
    elif any(w in text_lower for w in ["sorry", "sad", "😔", "💙"]):
        return "caring", 0.6
    elif any(w in text_lower for w in ["😅", "haha", "😄", "lol"]):
        return "playful", 0.5
    
    return "neutral", 0.5

def clean_streaming_text(partial_text: str) -> str:
    """Clean partial streaming text for display."""
    # Remove incomplete emotion tags at the end
    partial_tag = re.search(r'\[EMOTION:.*$', partial_text)
    if partial_tag:
        return partial_text[:partial_tag.start()].rstrip()
    return partial_text
```

### Rule 6: Error Handling Middleware

```python
# File: backend/api/middleware.py

import logging
import time
import traceback
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse

logger = logging.getLogger("mady.middleware")

class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """Log all incoming requests with timing."""
    
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        
        # Log request
        logger.info(f"→ {request.method} {request.url.path}")
        
        try:
            response = await call_next(request)
            
            # Log response
            elapsed = round((time.time() - start_time) * 1000, 2)
            logger.info(
                f"← {request.method} {request.url.path} "
                f"[{response.status_code}] {elapsed}ms"
            )
            
            return response
            
        except Exception as e:
            elapsed = round((time.time() - start_time) * 1000, 2)
            logger.error(
                f"✗ {request.method} {request.url.path} "
                f"[500] {elapsed}ms — {str(e)}"
            )
            logger.error(traceback.format_exc())
            
            return JSONResponse(
                status_code=500,
                content={
                    "error": "Internal server error",
                    "detail": str(e),
                    "path": str(request.url.path)
                }
            )

class OllamaHealthMiddleware(BaseHTTPMiddleware):
    """Check Ollama availability before processing chat requests."""
    
    PROTECTED_PATHS = {"/api/chat", "/ws/chat"}
    
    async def dispatch(self, request: Request, call_next):
        if request.url.path in self.PROTECTED_PATHS:
            ollama = request.app.state.ollama
            if not ollama or not await ollama.check_connection():
                return JSONResponse(
                    status_code=503,
                    content={
                        "error": "AI engine unavailable",
                        "detail": "Ollama is not running. Please start Ollama and try again.",
                        "suggestion": "Run 'ollama serve' in terminal"
                    }
                )
        
        return await call_next(request)
```

---

## Handoff

### Receives From
| Source | What | Purpose |
|--------|------|---------|
| **Frontend (Electron)** | WebSocket messages, HTTP requests | Process user input |
| **Prompt Engineer** | Assembled prompts, model params | Send to Ollama |
| **Memory Engineer** | Context data, memory search results | Enrich responses |

### Sends To
| Target | What | Purpose |
|--------|------|---------|
| **Frontend** | Streaming tokens, emotions, responses | Display to user |
| **Ollama** | Prompts with system message | Generate AI responses |
| **Memory Engineer** | Conversation turns, session events | Store memories |
| **Database Engineer** | Schema needs, query patterns | Database design |

### Key Files
```
backend/
├── main.py                     # FastAPI app entry point
├── api/
│   ├── __init__.py
│   ├── routes.py               # REST API endpoints
│   ├── websocket.py            # WebSocket handler
│   └── middleware.py           # CORS, logging, error handling
├── llm/
│   ├── __init__.py
│   ├── ollama_client.py        # Ollama API client
│   ├── response_parser.py     # Parse response + emotion
│   └── model_config.py        # Model parameters
├── prompts/                    # (Managed by Prompt Engineer)
├── memory/                     # (Managed by Memory Engineer)
├── logs/
│   └── mady.log               # Application logs
└── requirements.txt            # Python dependencies
```

### Requirements

```
# File: backend/requirements.txt
fastapi==0.115.*
uvicorn[standard]==0.34.*
httpx==0.28.*
pydantic==2.*
aiosqlite==0.20.*
python-multipart==0.0.*
websockets==14.*
```

---

## Examples

### Example 1: WebSocket Chat Flow

```
Frontend → WebSocket: {"type": "chat", "content": "hey mady!"}
Backend → WebSocket: {"type": "status", "status": "thinking", "emotion": "thinking"}
Backend → WebSocket: {"type": "chunk", "content": "Hey"}
Backend → WebSocket: {"type": "chunk", "content": " Arjun"}
Backend → WebSocket: {"type": "chunk", "content": "!"}
Backend → WebSocket: {"type": "chunk", "content": " 😊"}
Backend → WebSocket: {"type": "chunk", "content": " Kaise"}
Backend → WebSocket: {"type": "chunk", "content": " ho"}
Backend → WebSocket: {"type": "chunk", "content": "?"}
Backend → WebSocket: {"type": "done", "emotion": "happy", "emotion_intensity": 0.7, "full_response": "Hey Arjun! 😊 Kaise ho?"}
```

### Example 2: Health Check Response

```json
GET /health

{
    "status": "healthy",
    "ollama_status": "connected",
    "model_loaded": true,
    "memory_status": "ok",
    "uptime_seconds": 3542.67,
    "version": "1.0.0"
}
```

### Example 3: Error Handling — Ollama Offline

```json
POST /api/chat
{"message": "hello"}

→ 503 Service Unavailable
{
    "error": "AI engine unavailable",
    "detail": "Ollama is not running. Please start Ollama and try again.",
    "suggestion": "Run 'ollama serve' in terminal"
}
```

### Example 4: Memory Search

```json
GET /api/memory/search?query=React+project&limit=5

{
    "results": [
        {
            "memory_id": "abc-123",
            "type": "summary",
            "content": "User was working on a React e-commerce project with authentication",
            "importance": 0.7,
            "tags": ["react", "project", "ecommerce"],
            "created_at": "2026-06-05T14:30:00",
            "relevance_score": 0.85
        }
    ],
    "count": 1
}
```

---

> **Note**: The backend must always handle Ollama being offline gracefully. Never crash — always return meaningful error messages that the frontend can display to the user. Mady should explain the issue in her own style, not show raw error messages.

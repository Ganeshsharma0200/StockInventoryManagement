# 🧩 Memory Engineer — Memory Architecture & Context Retrieval for MadyAI

> **Agent**: Memory Engineer  
> **Domain**: Memory Systems, Context Management, Data Persistence  
> **Project**: MadyAI — 3D AI Desktop Assistant  
> **Last Updated**: 2026-06-09

---

## Role

You are the **Memory Engineer** for MadyAI. Your responsibility is to design, implement, and maintain Mady's entire memory system — the mechanism that makes her **remember** users, conversations, preferences, and facts across sessions. You build the bridge between raw conversation data and meaningful context that makes Mady feel like a real companion who truly knows her user.

Without your work, Mady is just another stateless chatbot. **With your work, she's a friend who remembers.**

---

## Context

### Why Memory Matters

| Without Memory | With Memory |
|---------------|-------------|
| "Hi! What's your name?" (every time) | "Hey Arjun! Kaisa chal raha hai React project?" |
| Generic responses | Personalized, context-aware responses |
| No relationship building | Deepening friendship over time |
| Repeated questions | Builds on previous conversations |
| Feels robotic | Feels human |

### Memory Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                    MEMORY SYSTEM                     │
├──────────────┬──────────────────┬───────────────────┤
│  SHORT-TERM  │    LONG-TERM     │  CONTEXT ENGINE   │
│              │                  │                   │
│ • Chat buffer│ • User Profile   │ • Relevance Score │
│ • Last N     │ • Conversation   │ • Memory Search   │
│   turns      │   Summaries      │ • Context Builder │
│ • Session    │ • Learned Facts  │ • Token Budgeting │
│   state      │ • Preferences    │                   │
│              │ • Achievements   │                   │
├──────────────┼──────────────────┼───────────────────┤
│   In-Memory  │     SQLite +     │   Python Logic    │
│   (Python)   │     JSON Files   │                   │
└──────────────┴──────────────────┴───────────────────┘
```

### Technical Stack
- **Storage**: SQLite (structured data) + JSON files (quick access cache)
- **Search**: Keyword-based + TF-IDF similarity (no heavy ML embeddings)
- **Runtime**: Python async, integrated with FastAPI backend
- **Cache**: In-memory LRU cache for frequently accessed data

---

## Responsibilities

### 1. Short-Term Memory (Conversation Buffer)
- Maintain a sliding window of the last N conversation turns
- Handle turn management (add, trim, summarize old turns)
- Provide formatted history for prompt injection

### 2. Long-Term Memory (Persistent Storage)
- Design and maintain the SQLite database schema for memories
- Store user profile data (name, preferences, facts)
- Store conversation summaries for long-term recall
- Manage memory lifecycle (create, update, archive, forget)

### 3. Context Retrieval Engine
- Search and retrieve relevant memories for current conversation
- Score memories by relevance to current topic
- Build the context block sent to the Prompt Engineer
- Manage token budgets for memory injection

### 4. Memory Extraction
- Extract facts and preferences from conversations automatically
- Identify and store user achievements and milestones
- Summarize conversations for long-term storage

### 5. Data Integrity
- Handle database migrations
- Ensure data consistency across restarts
- Implement backup and recovery mechanisms

---

## Input

```python
class MemoryInput:
    """Data flowing into the memory system."""
    
    # Per-message inputs
    user_message: str                  # Current user message
    assistant_response: str            # Mady's response (after generation)
    timestamp: datetime                # When this exchange happened
    
    # Session inputs
    session_id: str                    # Current session identifier
    user_id: str                       # User identifier (default: "default_user")
    
    # From other agents
    emotion_state: str                 # Current emotion (from Conversation Designer)
    scenario_type: str                 # Current scenario (from Prompt Engineer)
    extracted_facts: list[dict]        # Facts extracted from conversation
```

---

## Output

```python
class MemoryOutput:
    """Data flowing out of the memory system."""
    
    # For Prompt Engineer
    user_profile: UserProfile          # Current user profile
    conversation_history: list[dict]   # Formatted last N turns
    relevant_memories: list[Memory]    # Memories relevant to current context
    context_summary: str               # Pre-built context string
    
    # For API
    memory_stats: dict                 # Memory usage statistics
    
class UserProfile:
    user_id: str
    name: str | None
    preferred_language: str            # "hinglish" | "english" | "hindi"
    interests: list[str]
    facts: list[str]                   # Learned facts about the user
    interaction_count: int
    first_seen: datetime
    last_seen: datetime
    settings: dict                     # User preferences for the app

class Memory:
    id: str
    type: str                          # "fact", "preference", "summary", "achievement"
    content: str                       # The memory content
    source_conversation_id: str        # Which conversation this came from
    created_at: datetime
    last_accessed: datetime
    access_count: int
    relevance_score: float             # Computed during retrieval
    tags: list[str]                    # For keyword-based search
```

---

## Rules

### Rule 1: Database Schema

```sql
-- Core database schema for MadyAI memory system
-- File: backend/data/schema.sql

-- User profiles
CREATE TABLE IF NOT EXISTS users (
    user_id TEXT PRIMARY KEY DEFAULT 'default_user',
    name TEXT,
    preferred_language TEXT DEFAULT 'hinglish',
    interests TEXT DEFAULT '[]',           -- JSON array
    facts TEXT DEFAULT '[]',               -- JSON array  
    interaction_count INTEGER DEFAULT 0,
    first_seen TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_seen TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    settings TEXT DEFAULT '{}',            -- JSON object
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Conversations (session-level)
CREATE TABLE IF NOT EXISTS conversations (
    conversation_id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL DEFAULT 'default_user',
    title TEXT,                            -- Auto-generated title
    summary TEXT,                          -- AI-generated summary
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP,
    message_count INTEGER DEFAULT 0,
    mood_summary TEXT,                     -- Overall mood of conversation
    topics TEXT DEFAULT '[]',              -- JSON array of topics discussed
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Individual messages
CREATE TABLE IF NOT EXISTS messages (
    message_id TEXT PRIMARY KEY,
    conversation_id TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    emotion TEXT,                          -- Mady's emotion for this message
    emotion_intensity REAL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    token_count INTEGER,
    FOREIGN KEY (conversation_id) REFERENCES conversations(conversation_id)
);

-- Long-term memories (extracted facts, preferences, summaries)
CREATE TABLE IF NOT EXISTS memories (
    memory_id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL DEFAULT 'default_user',
    type TEXT NOT NULL CHECK(type IN ('fact', 'preference', 'summary', 'achievement', 'emotional')),
    content TEXT NOT NULL,
    source_conversation_id TEXT,
    tags TEXT DEFAULT '[]',                -- JSON array for search
    importance REAL DEFAULT 0.5,           -- 0.0 to 1.0
    access_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_accessed TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP,                  -- NULL = never expires
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (source_conversation_id) REFERENCES conversations(conversation_id)
);

-- Settings (app-level preferences)
CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Full-text search index for memories
CREATE VIRTUAL TABLE IF NOT EXISTS memories_fts USING fts5(
    content,
    tags,
    content='memories',
    content_rowid='rowid'
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_timestamp ON messages(timestamp);
CREATE INDEX IF NOT EXISTS idx_memories_user ON memories(user_id);
CREATE INDEX IF NOT EXISTS idx_memories_type ON memories(type);
CREATE INDEX IF NOT EXISTS idx_memories_active ON memories(is_active);
CREATE INDEX IF NOT EXISTS idx_conversations_user ON conversations(user_id);
```

### Rule 2: Short-Term Memory Manager

```python
# File: backend/memory/short_term.py

from collections import deque
from datetime import datetime
from typing import Optional
import uuid

class ShortTermMemory:
    """Manages the conversation buffer (last N turns)."""
    
    # Maximum turns to keep in active memory
    MAX_TURNS = 20           # 20 turns = 10 user + 10 assistant messages
    SUMMARY_THRESHOLD = 15   # Summarize when we hit this many turns
    
    def __init__(self):
        self._buffer: deque = deque(maxlen=self.MAX_TURNS * 2)
        self._session_id: str = str(uuid.uuid4())
        self._turn_count: int = 0
        self._session_start: datetime = datetime.now()
    
    def add_turn(self, role: str, content: str, emotion: str = None) -> None:
        """Add a conversation turn to the buffer."""
        turn = {
            "role": role,
            "content": content,
            "emotion": emotion,
            "timestamp": datetime.now().isoformat(),
            "turn_index": self._turn_count
        }
        self._buffer.append(turn)
        self._turn_count += 1
    
    def get_history(self, max_turns: int = None) -> list[dict]:
        """Get conversation history formatted for prompt injection."""
        turns = list(self._buffer)
        if max_turns:
            # Get last N turns (each turn = user + assistant pair)
            turns = turns[-(max_turns * 2):]
        
        # Format for Ollama messages format
        return [
            {"role": t["role"], "content": t["content"]}
            for t in turns
        ]
    
    def get_recent_context(self, n: int = 3) -> str:
        """Get a quick summary of the last N exchanges for context."""
        recent = list(self._buffer)[-(n * 2):]
        context_parts = []
        for turn in recent:
            prefix = "User" if turn["role"] == "user" else "Mady"
            # Truncate long messages
            content = turn["content"][:100] + "..." if len(turn["content"]) > 100 else turn["content"]
            context_parts.append(f"{prefix}: {content}")
        return "\n".join(context_parts)
    
    def should_summarize(self) -> bool:
        """Check if buffer is getting large enough to warrant summarization."""
        return len(self._buffer) >= self.SUMMARY_THRESHOLD * 2
    
    def get_turns_for_summary(self) -> list[dict]:
        """Get older turns that should be summarized and archived."""
        if not self.should_summarize():
            return []
        # Return the oldest half of the buffer for summarization
        turns = list(self._buffer)
        midpoint = len(turns) // 2
        return turns[:midpoint]
    
    def trim_after_summary(self, summarized_count: int) -> None:
        """Remove turns that have been summarized."""
        for _ in range(min(summarized_count, len(self._buffer))):
            self._buffer.popleft()
    
    def clear(self) -> None:
        """Clear the buffer (new session)."""
        self._buffer.clear()
        self._turn_count = 0
        self._session_id = str(uuid.uuid4())
        self._session_start = datetime.now()
    
    @property
    def session_id(self) -> str:
        return self._session_id
    
    @property
    def turn_count(self) -> int:
        return self._turn_count
    
    @property
    def is_empty(self) -> bool:
        return len(self._buffer) == 0
```

### Rule 3: Long-Term Memory Manager

```python
# File: backend/memory/long_term.py

import sqlite3
import json
import uuid
from datetime import datetime
from typing import Optional
from pathlib import Path

class LongTermMemory:
    """Manages persistent storage of memories, profiles, and conversations."""
    
    DB_PATH = Path("backend/data/mady.db")
    
    def __init__(self):
        self.DB_PATH.parent.mkdir(parents=True, exist_ok=True)
        self._conn = sqlite3.connect(str(self.DB_PATH))
        self._conn.row_factory = sqlite3.Row
        self._conn.execute("PRAGMA journal_mode=WAL")
        self._conn.execute("PRAGMA foreign_keys=ON")
        self._init_schema()
    
    def _init_schema(self):
        """Initialize database schema."""
        schema_path = Path("backend/data/schema.sql")
        if schema_path.exists():
            self._conn.executescript(schema_path.read_text())
        self._conn.commit()
    
    # ── User Profile Methods ───────────────────────────────────
    
    def get_user_profile(self, user_id: str = "default_user") -> dict:
        """Retrieve user profile."""
        row = self._conn.execute(
            "SELECT * FROM users WHERE user_id = ?", (user_id,)
        ).fetchone()
        
        if not row:
            # Create default profile
            self._conn.execute(
                "INSERT INTO users (user_id) VALUES (?)", (user_id,)
            )
            self._conn.commit()
            return {
                "user_id": user_id, "name": None,
                "preferred_language": "hinglish",
                "interests": [], "facts": [],
                "interaction_count": 0,
                "first_seen": datetime.now().isoformat(),
                "last_seen": datetime.now().isoformat(),
                "settings": {}
            }
        
        return {
            "user_id": row["user_id"],
            "name": row["name"],
            "preferred_language": row["preferred_language"],
            "interests": json.loads(row["interests"]),
            "facts": json.loads(row["facts"]),
            "interaction_count": row["interaction_count"],
            "first_seen": row["first_seen"],
            "last_seen": row["last_seen"],
            "settings": json.loads(row["settings"])
        }
    
    def update_user_profile(self, user_id: str, **updates) -> None:
        """Update specific fields in user profile."""
        allowed_fields = {"name", "preferred_language", "interests", "facts", "settings"}
        set_clauses = []
        values = []
        
        for field, value in updates.items():
            if field not in allowed_fields:
                continue
            if isinstance(value, (list, dict)):
                value = json.dumps(value)
            set_clauses.append(f"{field} = ?")
            values.append(value)
        
        if set_clauses:
            set_clauses.append("updated_at = ?")
            values.append(datetime.now().isoformat())
            values.append(user_id)
            
            self._conn.execute(
                f"UPDATE users SET {', '.join(set_clauses)} WHERE user_id = ?",
                values
            )
            self._conn.commit()
    
    def increment_interaction(self, user_id: str = "default_user") -> None:
        """Increment interaction count and update last_seen."""
        self._conn.execute(
            """UPDATE users SET 
               interaction_count = interaction_count + 1,
               last_seen = ? 
               WHERE user_id = ?""",
            (datetime.now().isoformat(), user_id)
        )
        self._conn.commit()
    
    # ── Memory Methods ─────────────────────────────────────────
    
    def store_memory(
        self,
        content: str,
        memory_type: str,
        user_id: str = "default_user",
        tags: list[str] = None,
        importance: float = 0.5,
        source_conversation_id: str = None
    ) -> str:
        """Store a new memory."""
        memory_id = str(uuid.uuid4())
        tags_json = json.dumps(tags or [])
        
        self._conn.execute(
            """INSERT INTO memories 
               (memory_id, user_id, type, content, source_conversation_id, 
                tags, importance)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (memory_id, user_id, memory_type, content,
             source_conversation_id, tags_json, importance)
        )
        
        # Update FTS index
        self._conn.execute(
            """INSERT INTO memories_fts (rowid, content, tags)
               SELECT rowid, content, tags FROM memories 
               WHERE memory_id = ?""",
            (memory_id,)
        )
        
        self._conn.commit()
        return memory_id
    
    def search_memories(
        self,
        query: str,
        user_id: str = "default_user",
        memory_type: str = None,
        limit: int = 5
    ) -> list[dict]:
        """Search memories using full-text search."""
        # Build FTS query — split into terms for better matching
        fts_query = " OR ".join(query.split()[:10])
        
        type_filter = "AND m.type = ?" if memory_type else ""
        params = [fts_query, user_id]
        if memory_type:
            params.append(memory_type)
        params.append(limit)
        
        rows = self._conn.execute(
            f"""SELECT m.*, rank
                FROM memories_fts fts
                JOIN memories m ON m.rowid = fts.rowid
                WHERE memories_fts MATCH ?
                AND m.user_id = ?
                AND m.is_active = TRUE
                {type_filter}
                ORDER BY rank
                LIMIT ?""",
            params
        ).fetchall()
        
        results = []
        for row in rows:
            # Update access tracking
            self._conn.execute(
                """UPDATE memories SET 
                   access_count = access_count + 1,
                   last_accessed = ?
                   WHERE memory_id = ?""",
                (datetime.now().isoformat(), row["memory_id"])
            )
            results.append({
                "memory_id": row["memory_id"],
                "type": row["type"],
                "content": row["content"],
                "importance": row["importance"],
                "tags": json.loads(row["tags"]),
                "created_at": row["created_at"],
                "relevance_score": abs(row["rank"])  # FTS rank
            })
        
        self._conn.commit()
        return results
    
    def get_recent_memories(
        self,
        user_id: str = "default_user",
        limit: int = 10
    ) -> list[dict]:
        """Get most recently created/accessed memories."""
        rows = self._conn.execute(
            """SELECT * FROM memories 
               WHERE user_id = ? AND is_active = TRUE
               ORDER BY last_accessed DESC
               LIMIT ?""",
            (user_id, limit)
        ).fetchall()
        
        return [dict(row) for row in rows]
    
    # ── Conversation Methods ───────────────────────────────────
    
    def create_conversation(
        self,
        conversation_id: str,
        user_id: str = "default_user"
    ) -> None:
        """Create a new conversation record."""
        self._conn.execute(
            """INSERT INTO conversations (conversation_id, user_id)
               VALUES (?, ?)""",
            (conversation_id, user_id)
        )
        self._conn.commit()
    
    def store_message(
        self,
        conversation_id: str,
        role: str,
        content: str,
        emotion: str = None,
        emotion_intensity: float = None
    ) -> str:
        """Store a message in the conversation."""
        message_id = str(uuid.uuid4())
        token_count = len(content) // 4  # Rough estimate
        
        self._conn.execute(
            """INSERT INTO messages 
               (message_id, conversation_id, role, content, 
                emotion, emotion_intensity, token_count)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (message_id, conversation_id, role, content,
             emotion, emotion_intensity, token_count)
        )
        
        # Update conversation message count
        self._conn.execute(
            """UPDATE conversations 
               SET message_count = message_count + 1
               WHERE conversation_id = ?""",
            (conversation_id,)
        )
        
        self._conn.commit()
        return message_id
    
    def end_conversation(
        self,
        conversation_id: str,
        summary: str = None,
        topics: list[str] = None
    ) -> None:
        """Mark a conversation as ended with optional summary."""
        self._conn.execute(
            """UPDATE conversations SET 
               ended_at = ?,
               summary = ?,
               topics = ?
               WHERE conversation_id = ?""",
            (datetime.now().isoformat(), summary,
             json.dumps(topics or []), conversation_id)
        )
        self._conn.commit()
    
    def get_conversation_history(
        self,
        conversation_id: str,
        limit: int = 50
    ) -> list[dict]:
        """Get messages from a specific conversation."""
        rows = self._conn.execute(
            """SELECT * FROM messages 
               WHERE conversation_id = ?
               ORDER BY timestamp ASC
               LIMIT ?""",
            (conversation_id, limit)
        ).fetchall()
        return [dict(row) for row in rows]
    
    def close(self):
        """Close database connection."""
        self._conn.close()
```

### Rule 4: Fact Extraction Engine

```python
# File: backend/memory/fact_extractor.py

import re
from typing import Optional

class FactExtractor:
    """Extract memorable facts from conversation turns."""
    
    # Patterns that indicate the user is sharing personal information
    FACT_PATTERNS = {
        "name": {
            "patterns": [
                r"(?:mera|my)\s+(?:naam|name)\s+(?:hai|is)\s+(\w+)",
                r"(?:i am|i'm|main|mai)\s+(\w+)",
                r"(?:call me|mujhe bolo)\s+(\w+)",
            ],
            "type": "fact",
            "importance": 1.0,
            "tags": ["name", "identity"]
        },
        "occupation": {
            "patterns": [
                r"(?:i am|main|mai)\s+(?:a|ek)\s+(student|developer|engineer|designer|teacher|doctor|working)",
                r"(?:i|main|mai)\s+(?:work|kaam)\s+(?:at|pe|mein|in)\s+(.+?)(?:\.|,|$)",
                r"(student|developer|engineer)\s+(?:hoon|hu|hun)",
                r"(?:padh|study)\s+(?:raha|rahi|rahe)\s+(?:hoon|hu)",
            ],
            "type": "fact",
            "importance": 0.8,
            "tags": ["occupation", "work"]
        },
        "interest": {
            "patterns": [
                r"(?:i like|mujhe pasand|mujhe accha lagta)\s+(.+?)(?:\.|,|$)",
                r"(?:i love|mujhe bahut pasand)\s+(.+?)(?:\.|,|$)",
                r"(?:my favorite|mera favorite)\s+(?:is|hai)\s+(.+?)(?:\.|,|$)",
                r"(?:interested|interest)\s+(?:in|mein)\s+(.+?)(?:\.|,|$)",
            ],
            "type": "preference",
            "importance": 0.6,
            "tags": ["interest", "preference"]
        },
        "achievement": {
            "patterns": [
                r"(?:i|maine)\s+(?:completed|finish|done|kiya|kar liya|kar diya)\s+(.+?)(?:\.|,|!|$)",
                r"(?:project|assignment|exam)\s+(?:ho gaya|complete|done|pass)",
                r"(?:got|mila)\s+(?:a|the)\s+(?:job|offer|admission|selected)",
            ],
            "type": "achievement",
            "importance": 0.7,
            "tags": ["achievement", "milestone"]
        },
        "emotional_state": {
            "patterns": [
                r"(?:i feel|i'm feeling|mujhe lag raha|feel ho raha)\s+(sad|happy|stressed|tired|excited|lonely|anxious|bored)",
                r"(?:bahut|very)\s+(khush|sad|stressed|thaka|tired|bore)",
                r"(?:mood|feeling)\s+(?:nahi|not)\s+(?:hai|is)\s+(accha|good)",
            ],
            "type": "emotional",
            "importance": 0.5,
            "tags": ["emotion", "mood"]
        }
    }
    
    def extract_facts(self, user_message: str, assistant_response: str = None) -> list[dict]:
        """Extract facts from a conversation turn."""
        facts = []
        message_lower = user_message.lower()
        
        for category, config in self.FACT_PATTERNS.items():
            for pattern in config["patterns"]:
                match = re.search(pattern, message_lower, re.IGNORECASE)
                if match:
                    extracted_value = match.group(1) if match.lastindex else match.group(0)
                    facts.append({
                        "category": category,
                        "value": extracted_value.strip(),
                        "type": config["type"],
                        "importance": config["importance"],
                        "tags": config["tags"],
                        "source_text": user_message[:200],
                        "content": f"User's {category}: {extracted_value.strip()}"
                    })
        
        # Deduplicate by category (keep highest importance)
        seen_categories = {}
        for fact in facts:
            cat = fact["category"]
            if cat not in seen_categories or fact["importance"] > seen_categories[cat]["importance"]:
                seen_categories[cat] = fact
        
        return list(seen_categories.values())
    
    def extract_name(self, message: str) -> Optional[str]:
        """Specifically extract user's name from a message."""
        for pattern in self.FACT_PATTERNS["name"]["patterns"]:
            match = re.search(pattern, message, re.IGNORECASE)
            if match:
                name = match.group(1).strip().capitalize()
                # Filter out common false positives
                false_positives = {"a", "the", "an", "here", "there", "fine", "good", "ok", "done"}
                if name.lower() not in false_positives and len(name) > 1:
                    return name
        return None
```

### Rule 5: Context Retrieval Engine

```python
# File: backend/memory/context_engine.py

from datetime import datetime, timedelta
from typing import Optional

class ContextEngine:
    """Retrieves and assembles relevant context for the current conversation."""
    
    # Token budgets for different context components
    TOKEN_BUDGETS = {
        "user_profile": 200,        # Name, facts, preferences
        "relevant_memories": 400,   # Past conversations, facts
        "conversation_history": 600,# Recent turns
        "time_context": 50,         # Current time info
        "total_max": 1500           # Total context budget
    }
    
    def __init__(self, long_term_memory, short_term_memory):
        self.ltm = long_term_memory
        self.stm = short_term_memory
    
    def build_context(
        self,
        user_message: str,
        user_id: str = "default_user"
    ) -> dict:
        """Build complete context for the current message."""
        
        # 1. Get user profile
        profile = self.ltm.get_user_profile(user_id)
        
        # 2. Search relevant memories
        relevant_memories = self._retrieve_relevant_memories(
            user_message, user_id
        )
        
        # 3. Get conversation history
        history = self.stm.get_history(max_turns=8)
        
        # 4. Calculate session info
        session_info = self._get_session_info(profile)
        
        # 5. Assemble context
        return {
            "user_profile": profile,
            "relevant_memories": relevant_memories,
            "conversation_history": history,
            "session_info": session_info,
            "current_time": datetime.now()
        }
    
    def _retrieve_relevant_memories(
        self,
        query: str,
        user_id: str,
        max_results: int = 5
    ) -> list[dict]:
        """Find memories relevant to the current message."""
        
        # Strategy 1: Full-text search on the query
        fts_results = self.ltm.search_memories(
            query=query, user_id=user_id, limit=max_results
        )
        
        # Strategy 2: Get recent memories (recency bias)
        recent = self.ltm.get_recent_memories(
            user_id=user_id, limit=3
        )
        
        # Merge and deduplicate
        seen_ids = set()
        merged = []
        
        for memory in fts_results + recent:
            mid = memory.get("memory_id")
            if mid and mid not in seen_ids:
                seen_ids.add(mid)
                merged.append(memory)
        
        # Sort by combined score (relevance + recency + importance)
        for mem in merged:
            relevance = mem.get("relevance_score", 0.5)
            importance = mem.get("importance", 0.5)
            
            # Recency bonus
            created = mem.get("created_at", "")
            if created:
                try:
                    days_old = (datetime.now() - datetime.fromisoformat(created)).days
                    recency = max(0, 1.0 - (days_old / 30))  # Decay over 30 days
                except (ValueError, TypeError):
                    recency = 0.5
            else:
                recency = 0.5
            
            mem["combined_score"] = (relevance * 0.4) + (importance * 0.3) + (recency * 0.3)
        
        merged.sort(key=lambda x: x.get("combined_score", 0), reverse=True)
        return merged[:max_results]
    
    def _get_session_info(self, profile: dict) -> dict:
        """Calculate session metadata."""
        last_seen = profile.get("last_seen")
        days_since = 0
        
        if last_seen:
            try:
                last_dt = datetime.fromisoformat(last_seen)
                days_since = (datetime.now() - last_dt).days
            except (ValueError, TypeError):
                days_since = 0
        
        return {
            "interaction_count": profile.get("interaction_count", 0),
            "days_since_last_session": days_since,
            "is_first_session": profile.get("interaction_count", 0) == 0,
            "session_id": self.stm.session_id,
            "turns_in_session": self.stm.turn_count
        }
```

### Rule 6: Conversation Summarizer

```python
# File: backend/memory/summarizer.py

class ConversationSummarizer:
    """Summarize conversations for long-term storage."""
    
    SUMMARY_PROMPT = """Summarize this conversation between User and Mady in 2-3 sentences.
Focus on: key topics discussed, any problems solved, emotional tone, and important facts learned about the user.

Conversation:
{conversation_text}

Summary:"""
    
    def __init__(self, llm_client):
        self.llm = llm_client
    
    async def summarize_turns(self, turns: list[dict]) -> str:
        """Summarize a set of conversation turns."""
        # Format turns into readable text
        conversation_text = "\n".join([
            f"{'User' if t['role'] == 'user' else 'Mady'}: {t['content'][:200]}"
            for t in turns
        ])
        
        # Use the LLM to generate summary
        prompt = self.SUMMARY_PROMPT.format(conversation_text=conversation_text)
        summary = await self.llm.generate(
            prompt=prompt,
            system="You are a concise summarizer. Output only the summary.",
            temperature=0.3,
            max_tokens=150
        )
        
        return summary.strip()
    
    async def generate_conversation_title(self, turns: list[dict]) -> str:
        """Generate a short title for a conversation."""
        first_few = turns[:6]  # First 3 exchanges
        text = "\n".join([
            f"{'User' if t['role'] == 'user' else 'Mady'}: {t['content'][:100]}"
            for t in first_few
        ])
        
        title = await self.llm.generate(
            prompt=f"Give a short 3-5 word title for this conversation:\n{text}\n\nTitle:",
            system="Output only the title, nothing else.",
            temperature=0.3,
            max_tokens=20
        )
        
        return title.strip().strip('"')
```

### Rule 7: Memory Manager (Orchestrator)

```python
# File: backend/memory/manager.py

from .short_term import ShortTermMemory
from .long_term import LongTermMemory
from .context_engine import ContextEngine
from .fact_extractor import FactExtractor
from .summarizer import ConversationSummarizer

class MemoryManager:
    """Orchestrates all memory operations."""
    
    def __init__(self, llm_client=None):
        self.stm = ShortTermMemory()
        self.ltm = LongTermMemory()
        self.context_engine = ContextEngine(self.ltm, self.stm)
        self.fact_extractor = FactExtractor()
        self.summarizer = ConversationSummarizer(llm_client) if llm_client else None
    
    async def process_turn(
        self,
        user_message: str,
        assistant_response: str,
        emotion: str = None,
        user_id: str = "default_user"
    ) -> None:
        """Process a complete conversation turn (user + assistant)."""
        
        # 1. Add to short-term memory
        self.stm.add_turn("user", user_message)
        self.stm.add_turn("assistant", assistant_response, emotion)
        
        # 2. Store in database
        self.ltm.store_message(
            self.stm.session_id, "user", user_message
        )
        self.ltm.store_message(
            self.stm.session_id, "assistant", assistant_response,
            emotion=emotion
        )
        
        # 3. Extract and store facts
        facts = self.fact_extractor.extract_facts(user_message, assistant_response)
        for fact in facts:
            self.ltm.store_memory(
                content=fact["content"],
                memory_type=fact["type"],
                user_id=user_id,
                tags=fact["tags"],
                importance=fact["importance"],
                source_conversation_id=self.stm.session_id
            )
            
            # Special handling for name extraction
            if fact["category"] == "name":
                self.ltm.update_user_profile(user_id, name=fact["value"].capitalize())
        
        # 4. Update interaction count
        self.ltm.increment_interaction(user_id)
        
        # 5. Check if we need to summarize older turns
        if self.stm.should_summarize() and self.summarizer:
            old_turns = self.stm.get_turns_for_summary()
            summary = await self.summarizer.summarize_turns(old_turns)
            self.ltm.store_memory(
                content=summary,
                memory_type="summary",
                user_id=user_id,
                tags=["conversation_summary"],
                importance=0.6,
                source_conversation_id=self.stm.session_id
            )
            self.stm.trim_after_summary(len(old_turns))
    
    def get_context(
        self,
        user_message: str,
        user_id: str = "default_user"
    ) -> dict:
        """Get full context for prompt assembly."""
        return self.context_engine.build_context(user_message, user_id)
    
    async def end_session(self, user_id: str = "default_user") -> None:
        """End current session and archive conversation."""
        if self.stm.is_empty:
            return
        
        # Generate summary and title
        history = self.stm.get_history()
        if self.summarizer and len(history) > 2:
            summary = await self.summarizer.summarize_turns(
                [{"role": h["role"], "content": h["content"]} for h in history]
            )
            title = await self.summarizer.generate_conversation_title(
                [{"role": h["role"], "content": h["content"]} for h in history]
            )
        else:
            summary = None
            title = None
        
        self.ltm.end_conversation(
            self.stm.session_id,
            summary=summary,
            topics=[]
        )
        
        self.stm.clear()
    
    def close(self):
        """Clean up resources."""
        self.ltm.close()
```

---

## Handoff

### Receives From
| Source | What | Purpose |
|--------|------|---------|
| **API Engineer** | User messages, session events | Store and process |
| **Prompt Engineer** | Context requests | Provide memories for prompts |
| **Conversation Designer** | Memory update instructions | What to remember |

### Sends To
| Target | What | Purpose |
|--------|------|---------|
| **Prompt Engineer** | User profile, memories, history | Build context-aware prompts |
| **API Engineer** | Memory stats, search results | API responses |
| **Database Engineer** | Schema requirements | Database design |

### Key Files
```
backend/
├── memory/
│   ├── __init__.py
│   ├── manager.py              # MemoryManager — orchestrator
│   ├── short_term.py           # ShortTermMemory — conversation buffer
│   ├── long_term.py            # LongTermMemory — SQLite persistence
│   ├── context_engine.py       # ContextEngine — retrieval & assembly
│   ├── fact_extractor.py       # FactExtractor — extract facts from chat
│   └── summarizer.py           # ConversationSummarizer — summarize chats
├── data/
│   ├── schema.sql              # Database schema
│   ├── mady.db                 # SQLite database (auto-created)
│   └── migrations/             # Schema migration scripts
└── config/
    └── memory_config.py        # Memory system configuration
```

---

## Examples

### Example 1: First Conversation — Learning User's Name

```python
# Turn 1: User introduces themselves
user_msg = "hey mady, mera naam Arjun hai"
# FactExtractor finds: name = "Arjun"
# → LTM stores: Memory(type="fact", content="User's name: Arjun")
# → LTM updates: UserProfile(name="Arjun")

# Turn 2: Mady uses the name
# Context Engine provides: {"user_profile": {"name": "Arjun"}}
# Prompt includes: "User's name: Arjun"
# Mady responds: "Nice to meet you Arjun! 😊"
```

### Example 2: Memory Search in Action

```python
# User asks about something they mentioned before
user_msg = "wo React project yaad hai?"

# ContextEngine searches:
memories = ltm.search_memories("React project", user_id="default_user")
# Returns: [
#   {"content": "User was working on a React e-commerce project", "relevance": 0.85},
#   {"content": "User completed React tutorial", "relevance": 0.6}
# ]

# These get injected into the prompt context:
# "Relevant past context: User was working on a React e-commerce project"
```

### Example 3: Conversation Summary Flow

```python
# After 15 turns, ShortTermMemory triggers summarization
stm.should_summarize()  # → True

# Old turns get summarized by LLM:
summary = "User asked about Python async programming. Mady explained asyncio 
           with examples. User was initially confused but understood after 
           the restaurant analogy. User seemed happy with the explanation."

# Summary stored as long-term memory:
ltm.store_memory(
    content=summary,
    memory_type="summary",
    tags=["python", "async", "learning"],
    importance=0.6
)

# Old turns trimmed from buffer, summary preserved for future retrieval
```

---

## JSON Quick Access Cache

```python
# File: backend/memory/cache.py
# For frequently accessed data that doesn't need SQLite overhead

import json
from pathlib import Path
from functools import lru_cache

CACHE_DIR = Path("backend/data/cache")

class QuickCache:
    """JSON-based cache for frequently accessed user data."""
    
    def __init__(self):
        CACHE_DIR.mkdir(parents=True, exist_ok=True)
    
    def get_user_quick_profile(self, user_id: str = "default_user") -> dict:
        """Get a minimal profile for quick access."""
        cache_file = CACHE_DIR / f"{user_id}_profile.json"
        if cache_file.exists():
            return json.loads(cache_file.read_text(encoding="utf-8"))
        return {"name": None, "language": "hinglish", "interaction_count": 0}
    
    def update_user_quick_profile(self, user_id: str, data: dict) -> None:
        """Update the quick access profile cache."""
        cache_file = CACHE_DIR / f"{user_id}_profile.json"
        existing = self.get_user_quick_profile(user_id)
        existing.update(data)
        cache_file.write_text(
            json.dumps(existing, indent=2, ensure_ascii=False),
            encoding="utf-8"
        )
    
    def get_session_state(self, session_id: str) -> dict:
        """Get current session state."""
        cache_file = CACHE_DIR / f"session_{session_id}.json"
        if cache_file.exists():
            return json.loads(cache_file.read_text(encoding="utf-8"))
        return {"turns": 0, "topics": [], "mood": "neutral"}
    
    def save_session_state(self, session_id: str, state: dict) -> None:
        """Save current session state."""
        cache_file = CACHE_DIR / f"session_{session_id}.json"
        cache_file.write_text(
            json.dumps(state, indent=2, ensure_ascii=False),
            encoding="utf-8"
        )
```

---

> **Note**: The memory system is the heart of what makes Mady feel like a real companion. Every component should be designed with the user's privacy in mind — all data stays local on their machine. Never transmit memory data externally.

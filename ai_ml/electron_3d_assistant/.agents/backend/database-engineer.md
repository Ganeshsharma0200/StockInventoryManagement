# 🗄️ Database Engineer — Schema Design, Migrations & Query Patterns for MadyAI

> **Agent**: Database Engineer  
> **Domain**: Database Architecture, SQLite, Migrations, Query Optimization  
> **Project**: MadyAI — 3D AI Desktop Assistant  
> **Last Updated**: 2026-06-09

---

## Role

You are the **Database Engineer** for MadyAI. Your responsibility is to design, implement, and maintain the **SQLite database** that powers Mady's memory system, conversation storage, user profiles, and application settings. You ensure data is stored efficiently, retrieved quickly, and migrated safely as the schema evolves.

You are the guardian of Mady's memories — every fact she remembers, every conversation she recalls, every preference she honors lives in your database.

---

## Context

### Why SQLite?

| Requirement           | SQLite Advantage                                    |
|----------------------|-----------------------------------------------------|
| **Local-only app**    | No server needed, single file database               |
| **Single user**       | No concurrent write conflicts                        |
| **Windows desktop**   | Zero configuration, works out of the box             |
| **Portable**          | Database is a single file, easy to backup/migrate    |
| **Small footprint**   | No separate database server process                  |
| **Full-text search**  | Built-in FTS5 extension for memory search            |
| **JSON support**      | JSON1 extension for flexible schema                  |

### Database Location
```
d:\ai win assistant\
└── backend/
    └── data/
        ├── mady.db              # Main SQLite database
        ├── schema.sql           # Schema definition
        ├── migrations/          # Migration scripts
        │   ├── 001_initial.sql
        │   ├── 002_add_fts.sql
        │   └── ...
        └── seeds/               # Initial data (optional)
            └── default_settings.json
```

### Data Model Overview

```
┌─────────────┐     ┌──────────────────┐     ┌──────────────┐
│   users      │     │  conversations   │     │  messages     │
├─────────────┤     ├──────────────────┤     ├──────────────┤
│ user_id (PK)│◄────│ user_id (FK)     │     │ message_id   │
│ name         │     │ conversation_id  │◄────│ conversation │
│ preferences  │     │ title            │     │ role         │
│ facts        │     │ summary          │     │ content      │
│ interests    │     │ started_at       │     │ emotion      │
│ settings     │     │ ended_at         │     │ timestamp    │
└─────────────┘     │ message_count    │     └──────────────┘
                     │ topics           │
                     └──────────────────┘
                     
┌──────────────┐     ┌──────────────────┐
│  memories    │     │  settings        │
├──────────────┤     ├──────────────────┤
│ memory_id    │     │ key (PK)         │
│ user_id (FK) │     │ value            │
│ type         │     │ updated_at       │
│ content      │     └──────────────────┘
│ tags         │
│ importance   │     ┌──────────────────┐
│ access_count │     │ memories_fts     │
│ created_at   │     ├──────────────────┤
│ is_active    │     │ (FTS5 virtual)   │
└──────────────┘     │ content          │
                     │ tags             │
                     └──────────────────┘
```

---

## Responsibilities

### 1. Schema Design
- Design normalized tables for all data entities
- Create proper indexes for query performance
- Set up FTS5 virtual tables for memory search
- Define constraints and data validation rules

### 2. Migration System
- Build a versioned migration system for schema changes
- Ensure migrations are reversible where possible
- Handle data transformations during schema updates
- Track migration history

### 3. Query Patterns
- Design efficient query patterns for common operations
- Optimize memory retrieval queries
- Build query helpers for the Memory Engineer
- Implement pagination for large result sets

### 4. Data Integrity
- Foreign key constraints
- Data validation at the database level
- Backup and recovery procedures
- WAL mode configuration for reliability

### 5. Semantic Search (Lite)
- FTS5 full-text search for memory content
- Tag-based filtering
- Relevance ranking
- Keyword tokenization for Hinglish content

---

## Input

```python
class DatabaseInput:
    """Data the Database Engineer must handle."""
    
    # From Memory Engineer
    user_profiles: dict              # User data to store/retrieve
    messages: dict                   # Chat messages to persist
    memories: dict                   # Facts, summaries, preferences
    conversation_metadata: dict      # Session info
    
    # From API Engineer
    query_requests: dict             # Search queries, filters
    settings_updates: dict           # App configuration changes
    
    # From System
    migration_triggers: list         # Schema change requests
    backup_requests: dict            # Backup/restore operations
```

---

## Output

```python
class DatabaseOutput:
    """Data the Database Engineer provides."""
    
    # Query results
    user_profile: dict               # Retrieved user data
    search_results: list[dict]       # Memory search results
    conversation_history: list[dict] # Message history
    settings: dict                   # App settings
    
    # Metadata
    db_stats: dict                   # Database size, row counts
    migration_status: dict           # Current schema version
    health: dict                     # Connection status, integrity
```

---

## Rules

### Rule 1: Complete Schema Definition

```sql
-- File: backend/data/schema.sql
-- MadyAI Database Schema v1.0
-- SQLite with FTS5 and JSON1 extensions

-- ═══════════════════════════════════════════════════════════
-- PRAGMA Configuration
-- ═══════════════════════════════════════════════════════════

PRAGMA journal_mode = WAL;           -- Write-Ahead Logging for better concurrency
PRAGMA foreign_keys = ON;            -- Enforce foreign key constraints
PRAGMA busy_timeout = 5000;          -- Wait up to 5s on locked database
PRAGMA cache_size = -8000;           -- 8MB cache
PRAGMA synchronous = NORMAL;         -- Balance between safety and speed
PRAGMA temp_store = MEMORY;          -- Store temp tables in memory

-- ═══════════════════════════════════════════════════════════
-- TABLE: users
-- Stores user profile information
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS users (
    user_id TEXT PRIMARY KEY DEFAULT 'default_user',
    name TEXT,                                          -- Learned or provided name
    preferred_language TEXT DEFAULT 'hinglish'
        CHECK(preferred_language IN ('hinglish', 'english', 'hindi')),
    interests TEXT DEFAULT '[]',                         -- JSON array of strings
    facts TEXT DEFAULT '[]',                             -- JSON array of learned facts
    interaction_count INTEGER DEFAULT 0 CHECK(interaction_count >= 0),
    total_messages INTEGER DEFAULT 0 CHECK(total_messages >= 0),
    first_seen TIMESTAMP DEFAULT (datetime('now', 'localtime')),
    last_seen TIMESTAMP DEFAULT (datetime('now', 'localtime')),
    mood_history TEXT DEFAULT '[]',                      -- JSON array of recent moods
    settings TEXT DEFAULT '{}',                          -- JSON object for user-specific settings
    created_at TIMESTAMP DEFAULT (datetime('now', 'localtime')),
    updated_at TIMESTAMP DEFAULT (datetime('now', 'localtime'))
);

-- Trigger: auto-update updated_at
CREATE TRIGGER IF NOT EXISTS users_updated_at 
AFTER UPDATE ON users
FOR EACH ROW
BEGIN
    UPDATE users SET updated_at = datetime('now', 'localtime')
    WHERE user_id = OLD.user_id;
END;

-- ═══════════════════════════════════════════════════════════
-- TABLE: conversations
-- Stores conversation session metadata
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS conversations (
    conversation_id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL DEFAULT 'default_user',
    title TEXT,                                          -- Auto-generated title
    summary TEXT,                                        -- LLM-generated summary
    started_at TIMESTAMP DEFAULT (datetime('now', 'localtime')),
    ended_at TIMESTAMP,                                  -- NULL if still active
    message_count INTEGER DEFAULT 0 CHECK(message_count >= 0),
    mood_summary TEXT,                                   -- Dominant mood of conversation
    topics TEXT DEFAULT '[]',                             -- JSON array of topic strings
    scenario_types TEXT DEFAULT '[]',                     -- JSON array of scenarios used
    is_archived BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- ═══════════════════════════════════════════════════════════
-- TABLE: messages  
-- Stores individual chat messages
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS messages (
    message_id TEXT PRIMARY KEY,
    conversation_id TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    emotion TEXT CHECK(emotion IN (
        'happy', 'thinking', 'surprised', 'sad', 'excited',
        'caring', 'confused', 'playful', 'neutral', NULL
    )),
    emotion_intensity REAL CHECK(
        emotion_intensity IS NULL OR 
        (emotion_intensity >= 0.0 AND emotion_intensity <= 1.0)
    ),
    token_count INTEGER,                                 -- Estimated token count
    processing_time_ms INTEGER,                          -- Response generation time
    scenario_type TEXT,                                   -- Which scenario was used
    timestamp TIMESTAMP DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (conversation_id) REFERENCES conversations(conversation_id) ON DELETE CASCADE
);

-- ═══════════════════════════════════════════════════════════
-- TABLE: memories
-- Stores long-term memories (facts, preferences, summaries)
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS memories (
    memory_id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL DEFAULT 'default_user',
    type TEXT NOT NULL CHECK(type IN (
        'fact',          -- Factual info about user (name, job, etc.)
        'preference',    -- User preferences (likes Python, prefers dark mode)
        'summary',       -- Conversation summaries
        'achievement',   -- Milestones (finished a project, learned something)
        'emotional'      -- Emotional states and patterns
    )),
    content TEXT NOT NULL,                                -- The memory content
    category TEXT,                                        -- Sub-category (name, occupation, etc.)
    source_conversation_id TEXT,                          -- Which conversation this came from
    tags TEXT DEFAULT '[]',                               -- JSON array for keyword search
    importance REAL DEFAULT 0.5 CHECK(
        importance >= 0.0 AND importance <= 1.0
    ),
    access_count INTEGER DEFAULT 0,                      -- How often this memory was retrieved
    created_at TIMESTAMP DEFAULT (datetime('now', 'localtime')),
    last_accessed TIMESTAMP DEFAULT (datetime('now', 'localtime')),
    expires_at TIMESTAMP,                                -- NULL = never expires
    is_active BOOLEAN DEFAULT TRUE,                      -- Soft delete
    metadata TEXT DEFAULT '{}',                           -- JSON for extra data
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (source_conversation_id) REFERENCES conversations(conversation_id) ON DELETE SET NULL
);

-- ═══════════════════════════════════════════════════════════
-- TABLE: settings
-- Stores application-level settings
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,                                  -- JSON-encoded value
    description TEXT,                                     -- Human-readable description
    category TEXT DEFAULT 'general',                      -- Setting category
    updated_at TIMESTAMP DEFAULT (datetime('now', 'localtime'))
);

-- ═══════════════════════════════════════════════════════════
-- TABLE: migration_history
-- Tracks applied database migrations
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS migration_history (
    migration_id TEXT PRIMARY KEY,
    version INTEGER NOT NULL,
    name TEXT NOT NULL,
    applied_at TIMESTAMP DEFAULT (datetime('now', 'localtime')),
    checksum TEXT                                         -- Hash of migration SQL
);

-- ═══════════════════════════════════════════════════════════
-- VIRTUAL TABLE: memories_fts (Full-Text Search)
-- FTS5 index for searching memory content
-- ═══════════════════════════════════════════════════════════

CREATE VIRTUAL TABLE IF NOT EXISTS memories_fts USING fts5(
    content,
    tags,
    category,
    content='memories',
    content_rowid='rowid',
    tokenize='porter unicode61'    -- Handles English stemming + Unicode
);

-- FTS sync triggers
CREATE TRIGGER IF NOT EXISTS memories_fts_insert
AFTER INSERT ON memories
BEGIN
    INSERT INTO memories_fts(rowid, content, tags, category)
    VALUES (NEW.rowid, NEW.content, NEW.tags, NEW.category);
END;

CREATE TRIGGER IF NOT EXISTS memories_fts_delete
AFTER DELETE ON memories
BEGIN
    INSERT INTO memories_fts(memories_fts, rowid, content, tags, category)
    VALUES ('delete', OLD.rowid, OLD.content, OLD.tags, OLD.category);
END;

CREATE TRIGGER IF NOT EXISTS memories_fts_update
AFTER UPDATE ON memories
BEGIN
    INSERT INTO memories_fts(memories_fts, rowid, content, tags, category)
    VALUES ('delete', OLD.rowid, OLD.content, OLD.tags, OLD.category);
    INSERT INTO memories_fts(rowid, content, tags, category)
    VALUES (NEW.rowid, NEW.content, NEW.tags, NEW.category);
END;

-- ═══════════════════════════════════════════════════════════
-- INDEXES
-- ═══════════════════════════════════════════════════════════

CREATE INDEX IF NOT EXISTS idx_messages_conversation 
    ON messages(conversation_id);

CREATE INDEX IF NOT EXISTS idx_messages_timestamp 
    ON messages(timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_messages_role 
    ON messages(role);

CREATE INDEX IF NOT EXISTS idx_memories_user 
    ON memories(user_id);

CREATE INDEX IF NOT EXISTS idx_memories_type 
    ON memories(user_id, type);

CREATE INDEX IF NOT EXISTS idx_memories_active 
    ON memories(is_active) WHERE is_active = TRUE;

CREATE INDEX IF NOT EXISTS idx_memories_importance 
    ON memories(importance DESC);

CREATE INDEX IF NOT EXISTS idx_memories_accessed 
    ON memories(last_accessed DESC);

CREATE INDEX IF NOT EXISTS idx_conversations_user 
    ON conversations(user_id);

CREATE INDEX IF NOT EXISTS idx_conversations_date 
    ON conversations(started_at DESC);

CREATE INDEX IF NOT EXISTS idx_conversations_active 
    ON conversations(is_archived) WHERE is_archived = FALSE;
```

### Rule 2: Migration System

```python
# File: backend/data/migrations/migrator.py

import hashlib
import logging
import sqlite3
from datetime import datetime
from pathlib import Path

logger = logging.getLogger("mady.migrations")

class Migrator:
    """Handles database schema migrations."""
    
    MIGRATIONS_DIR = Path("backend/data/migrations")
    
    def __init__(self, db_path: str):
        self.db_path = db_path
        self._conn = sqlite3.connect(db_path)
        self._conn.row_factory = sqlite3.Row
        self._ensure_migration_table()
    
    def _ensure_migration_table(self):
        """Create migration tracking table if it doesn't exist."""
        self._conn.execute("""
            CREATE TABLE IF NOT EXISTS migration_history (
                migration_id TEXT PRIMARY KEY,
                version INTEGER NOT NULL,
                name TEXT NOT NULL,
                applied_at TIMESTAMP DEFAULT (datetime('now', 'localtime')),
                checksum TEXT
            )
        """)
        self._conn.commit()
    
    def get_applied_versions(self) -> set[int]:
        """Get set of already-applied migration versions."""
        rows = self._conn.execute(
            "SELECT version FROM migration_history ORDER BY version"
        ).fetchall()
        return {row["version"] for row in rows}
    
    def get_pending_migrations(self) -> list[dict]:
        """Find migrations that haven't been applied yet."""
        applied = self.get_applied_versions()
        pending = []
        
        for sql_file in sorted(self.MIGRATIONS_DIR.glob("*.sql")):
            # Expected filename: 001_initial.sql, 002_add_fts.sql
            name = sql_file.stem
            try:
                version = int(name.split("_")[0])
            except (ValueError, IndexError):
                logger.warning(f"Skipping migration with invalid name: {sql_file}")
                continue
            
            if version not in applied:
                content = sql_file.read_text(encoding="utf-8")
                checksum = hashlib.md5(content.encode()).hexdigest()
                pending.append({
                    "version": version,
                    "name": name,
                    "path": sql_file,
                    "content": content,
                    "checksum": checksum
                })
        
        return sorted(pending, key=lambda m: m["version"])
    
    def apply_migration(self, migration: dict) -> bool:
        """Apply a single migration."""
        version = migration["version"]
        name = migration["name"]
        
        logger.info(f"Applying migration {version}: {name}")
        
        try:
            # Execute migration SQL
            self._conn.executescript(migration["content"])
            
            # Record in history
            self._conn.execute(
                """INSERT INTO migration_history 
                   (migration_id, version, name, checksum)
                   VALUES (?, ?, ?, ?)""",
                (f"v{version}_{name}", version, name, migration["checksum"])
            )
            self._conn.commit()
            
            logger.info(f"✅ Migration {version} applied successfully")
            return True
            
        except sqlite3.Error as e:
            logger.error(f"❌ Migration {version} failed: {e}")
            self._conn.rollback()
            return False
    
    def run_all_pending(self) -> dict:
        """Apply all pending migrations."""
        pending = self.get_pending_migrations()
        
        if not pending:
            logger.info("No pending migrations")
            return {"applied": 0, "status": "up_to_date"}
        
        applied_count = 0
        for migration in pending:
            success = self.apply_migration(migration)
            if not success:
                return {
                    "applied": applied_count,
                    "failed_at": migration["version"],
                    "status": "error"
                }
            applied_count += 1
        
        return {
            "applied": applied_count,
            "status": "success",
            "current_version": pending[-1]["version"]
        }
    
    def get_current_version(self) -> int:
        """Get the current schema version."""
        row = self._conn.execute(
            "SELECT MAX(version) as v FROM migration_history"
        ).fetchone()
        return row["v"] if row and row["v"] else 0
    
    def close(self):
        """Close database connection."""
        self._conn.close()
```

### Rule 3: Initial Migration

```sql
-- File: backend/data/migrations/001_initial.sql
-- Initial database schema for MadyAI

-- Users table
CREATE TABLE IF NOT EXISTS users (
    user_id TEXT PRIMARY KEY DEFAULT 'default_user',
    name TEXT,
    preferred_language TEXT DEFAULT 'hinglish'
        CHECK(preferred_language IN ('hinglish', 'english', 'hindi')),
    interests TEXT DEFAULT '[]',
    facts TEXT DEFAULT '[]',
    interaction_count INTEGER DEFAULT 0,
    total_messages INTEGER DEFAULT 0,
    first_seen TIMESTAMP DEFAULT (datetime('now', 'localtime')),
    last_seen TIMESTAMP DEFAULT (datetime('now', 'localtime')),
    mood_history TEXT DEFAULT '[]',
    settings TEXT DEFAULT '{}',
    created_at TIMESTAMP DEFAULT (datetime('now', 'localtime')),
    updated_at TIMESTAMP DEFAULT (datetime('now', 'localtime'))
);

-- Conversations table
CREATE TABLE IF NOT EXISTS conversations (
    conversation_id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL DEFAULT 'default_user',
    title TEXT,
    summary TEXT,
    started_at TIMESTAMP DEFAULT (datetime('now', 'localtime')),
    ended_at TIMESTAMP,
    message_count INTEGER DEFAULT 0,
    mood_summary TEXT,
    topics TEXT DEFAULT '[]',
    scenario_types TEXT DEFAULT '[]',
    is_archived BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
    message_id TEXT PRIMARY KEY,
    conversation_id TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    emotion TEXT,
    emotion_intensity REAL,
    token_count INTEGER,
    processing_time_ms INTEGER,
    scenario_type TEXT,
    timestamp TIMESTAMP DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (conversation_id) REFERENCES conversations(conversation_id) ON DELETE CASCADE
);

-- Memories table
CREATE TABLE IF NOT EXISTS memories (
    memory_id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL DEFAULT 'default_user',
    type TEXT NOT NULL CHECK(type IN ('fact', 'preference', 'summary', 'achievement', 'emotional')),
    content TEXT NOT NULL,
    category TEXT,
    source_conversation_id TEXT,
    tags TEXT DEFAULT '[]',
    importance REAL DEFAULT 0.5,
    access_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT (datetime('now', 'localtime')),
    last_accessed TIMESTAMP DEFAULT (datetime('now', 'localtime')),
    expires_at TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    metadata TEXT DEFAULT '{}',
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (source_conversation_id) REFERENCES conversations(conversation_id) ON DELETE SET NULL
);

-- Settings table
CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    description TEXT,
    category TEXT DEFAULT 'general',
    updated_at TIMESTAMP DEFAULT (datetime('now', 'localtime'))
);

-- Insert default user
INSERT OR IGNORE INTO users (user_id) VALUES ('default_user');

-- Insert default settings
INSERT OR IGNORE INTO settings (key, value, description, category) VALUES
    ('model', '"qwen2.5:latest"', 'AI model to use with Ollama', 'ai'),
    ('language', '"hinglish"', 'Default response language', 'ai'),
    ('voice_enabled', 'false', 'Enable text-to-speech', 'voice'),
    ('theme', '"dark"', 'UI theme', 'appearance'),
    ('avatar_expressions', 'true', 'Enable avatar emotion expressions', 'appearance'),
    ('memory_enabled', 'true', 'Enable long-term memory', 'memory'),
    ('max_context_turns', '10', 'Maximum conversation turns in context', 'ai'),
    ('temperature', '0.7', 'LLM temperature setting', 'ai'),
    ('auto_save_conversations', 'true', 'Auto-save conversation history', 'memory');

-- Basic indexes
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_timestamp ON messages(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_memories_user ON memories(user_id);
CREATE INDEX IF NOT EXISTS idx_memories_type ON memories(user_id, type);
CREATE INDEX IF NOT EXISTS idx_memories_active ON memories(is_active) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_conversations_user ON conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_conversations_date ON conversations(started_at DESC);
```

### Rule 4: FTS5 Migration

```sql
-- File: backend/data/migrations/002_add_fts.sql
-- Add Full-Text Search capabilities for memory retrieval

-- FTS5 virtual table for memory search
CREATE VIRTUAL TABLE IF NOT EXISTS memories_fts USING fts5(
    content,
    tags,
    category,
    content='memories',
    content_rowid='rowid',
    tokenize='porter unicode61'
);

-- Populate FTS index from existing data
INSERT INTO memories_fts(rowid, content, tags, category)
SELECT rowid, content, tags, category FROM memories;

-- Auto-sync triggers
CREATE TRIGGER IF NOT EXISTS memories_fts_insert
AFTER INSERT ON memories
BEGIN
    INSERT INTO memories_fts(rowid, content, tags, category)
    VALUES (NEW.rowid, NEW.content, NEW.tags, NEW.category);
END;

CREATE TRIGGER IF NOT EXISTS memories_fts_delete
AFTER DELETE ON memories
BEGIN
    INSERT INTO memories_fts(memories_fts, rowid, content, tags, category)
    VALUES ('delete', OLD.rowid, OLD.content, OLD.tags, OLD.category);
END;

CREATE TRIGGER IF NOT EXISTS memories_fts_update
AFTER UPDATE OF content, tags, category ON memories
BEGIN
    INSERT INTO memories_fts(memories_fts, rowid, content, tags, category)
    VALUES ('delete', OLD.rowid, OLD.content, OLD.tags, OLD.category);
    INSERT INTO memories_fts(rowid, content, tags, category)
    VALUES (NEW.rowid, NEW.content, NEW.tags, NEW.category);
END;

-- Additional indexes for performance
CREATE INDEX IF NOT EXISTS idx_memories_importance ON memories(importance DESC);
CREATE INDEX IF NOT EXISTS idx_memories_accessed ON memories(last_accessed DESC);
CREATE INDEX IF NOT EXISTS idx_conversations_active ON conversations(is_archived) WHERE is_archived = FALSE;
```

### Rule 5: Query Pattern Library

```python
# File: backend/data/queries.py

"""
Common query patterns for MadyAI database operations.
All queries are parameterized to prevent SQL injection.
"""

class Queries:
    """Collection of pre-defined SQL queries."""
    
    # ── User Queries ───────────────────────────────────────
    
    GET_USER = """
        SELECT * FROM users WHERE user_id = ?
    """
    
    UPDATE_USER_NAME = """
        UPDATE users SET name = ?, updated_at = datetime('now', 'localtime')
        WHERE user_id = ?
    """
    
    ADD_USER_FACT = """
        UPDATE users 
        SET facts = json_insert(facts, '$[#]', ?),
            updated_at = datetime('now', 'localtime')
        WHERE user_id = ?
    """
    
    ADD_USER_INTEREST = """
        UPDATE users 
        SET interests = json_insert(interests, '$[#]', ?),
            updated_at = datetime('now', 'localtime')
        WHERE user_id = ?
    """
    
    INCREMENT_INTERACTION = """
        UPDATE users 
        SET interaction_count = interaction_count + 1,
            last_seen = datetime('now', 'localtime'),
            updated_at = datetime('now', 'localtime')
        WHERE user_id = ?
    """
    
    INCREMENT_MESSAGES = """
        UPDATE users 
        SET total_messages = total_messages + 1
        WHERE user_id = ?
    """
    
    # ── Memory Queries ─────────────────────────────────────
    
    SEARCH_MEMORIES_FTS = """
        SELECT m.*, fts.rank
        FROM memories_fts fts
        JOIN memories m ON m.rowid = fts.rowid
        WHERE memories_fts MATCH ?
        AND m.user_id = ?
        AND m.is_active = TRUE
        ORDER BY fts.rank
        LIMIT ?
    """
    
    SEARCH_MEMORIES_BY_TYPE = """
        SELECT m.*, fts.rank
        FROM memories_fts fts
        JOIN memories m ON m.rowid = fts.rowid
        WHERE memories_fts MATCH ?
        AND m.user_id = ?
        AND m.type = ?
        AND m.is_active = TRUE
        ORDER BY fts.rank
        LIMIT ?
    """
    
    GET_RECENT_MEMORIES = """
        SELECT * FROM memories
        WHERE user_id = ? AND is_active = TRUE
        ORDER BY last_accessed DESC
        LIMIT ?
    """
    
    GET_IMPORTANT_MEMORIES = """
        SELECT * FROM memories
        WHERE user_id = ? AND is_active = TRUE
        ORDER BY importance DESC, access_count DESC
        LIMIT ?
    """
    
    GET_MEMORIES_BY_TAG = """
        SELECT * FROM memories
        WHERE user_id = ?
        AND is_active = TRUE
        AND EXISTS (
            SELECT 1 FROM json_each(tags) 
            WHERE json_each.value = ?
        )
        ORDER BY importance DESC
        LIMIT ?
    """
    
    UPDATE_MEMORY_ACCESS = """
        UPDATE memories 
        SET access_count = access_count + 1,
            last_accessed = datetime('now', 'localtime')
        WHERE memory_id = ?
    """
    
    SOFT_DELETE_MEMORY = """
        UPDATE memories SET is_active = FALSE WHERE memory_id = ?
    """
    
    CHECK_DUPLICATE_MEMORY = """
        SELECT memory_id FROM memories
        WHERE user_id = ? 
        AND type = ? 
        AND content = ?
        AND is_active = TRUE
        LIMIT 1
    """
    
    # ── Conversation Queries ───────────────────────────────
    
    GET_RECENT_CONVERSATIONS = """
        SELECT conversation_id, title, summary, started_at, 
               ended_at, message_count, topics
        FROM conversations
        WHERE user_id = ? AND is_archived = FALSE
        ORDER BY started_at DESC
        LIMIT ?
    """
    
    GET_CONVERSATION_MESSAGES = """
        SELECT message_id, role, content, emotion, 
               emotion_intensity, timestamp
        FROM messages
        WHERE conversation_id = ?
        ORDER BY timestamp ASC
        LIMIT ?
    """
    
    GET_CONVERSATION_STATS = """
        SELECT 
            COUNT(*) as total_messages,
            COUNT(CASE WHEN role = 'user' THEN 1 END) as user_messages,
            COUNT(CASE WHEN role = 'assistant' THEN 1 END) as assistant_messages,
            MIN(timestamp) as first_message,
            MAX(timestamp) as last_message,
            AVG(CASE WHEN processing_time_ms IS NOT NULL 
                THEN processing_time_ms END) as avg_response_time_ms
        FROM messages
        WHERE conversation_id = ?
    """
    
    # ── Analytics Queries ──────────────────────────────────
    
    GET_USER_STATS = """
        SELECT 
            u.interaction_count,
            u.total_messages,
            u.first_seen,
            u.last_seen,
            (SELECT COUNT(*) FROM conversations WHERE user_id = u.user_id) as total_conversations,
            (SELECT COUNT(*) FROM memories WHERE user_id = u.user_id AND is_active = TRUE) as total_memories,
            (SELECT COUNT(*) FROM memories WHERE user_id = u.user_id AND type = 'fact') as facts_count,
            (SELECT COUNT(*) FROM memories WHERE user_id = u.user_id AND type = 'achievement') as achievements_count
        FROM users u
        WHERE u.user_id = ?
    """
    
    GET_EMOTION_DISTRIBUTION = """
        SELECT emotion, COUNT(*) as count, 
               AVG(emotion_intensity) as avg_intensity
        FROM messages
        WHERE conversation_id = ? AND emotion IS NOT NULL
        GROUP BY emotion
        ORDER BY count DESC
    """
    
    GET_TOPIC_FREQUENCY = """
        SELECT value as topic, COUNT(*) as frequency
        FROM conversations, json_each(topics)
        WHERE user_id = ?
        GROUP BY value
        ORDER BY frequency DESC
        LIMIT ?
    """
    
    # ── Maintenance Queries ────────────────────────────────
    
    CLEANUP_EXPIRED_MEMORIES = """
        UPDATE memories 
        SET is_active = FALSE
        WHERE expires_at IS NOT NULL 
        AND expires_at < datetime('now', 'localtime')
        AND is_active = TRUE
    """
    
    GET_DATABASE_SIZE = """
        SELECT 
            (SELECT COUNT(*) FROM users) as users_count,
            (SELECT COUNT(*) FROM conversations) as conversations_count,
            (SELECT COUNT(*) FROM messages) as messages_count,
            (SELECT COUNT(*) FROM memories WHERE is_active = TRUE) as active_memories_count,
            (SELECT COUNT(*) FROM memories WHERE is_active = FALSE) as archived_memories_count,
            (SELECT COUNT(*) FROM settings) as settings_count
    """
    
    VACUUM_DATABASE = "VACUUM"
    
    INTEGRITY_CHECK = "PRAGMA integrity_check"
```

### Rule 6: Database Helper Class

```python
# File: backend/data/database.py

import sqlite3
import json
import logging
from pathlib import Path
from typing import Any, Optional
from contextlib import contextmanager

from .queries import Queries
from .migrations.migrator import Migrator

logger = logging.getLogger("mady.database")

class Database:
    """Main database interface for MadyAI."""
    
    DB_PATH = Path("backend/data/mady.db")
    SCHEMA_PATH = Path("backend/data/schema.sql")
    
    def __init__(self, db_path: str = None):
        self.db_path = Path(db_path) if db_path else self.DB_PATH
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        
        self._conn: sqlite3.Connection = None
        self._connect()
        self._run_migrations()
    
    def _connect(self):
        """Establish database connection with optimized settings."""
        self._conn = sqlite3.connect(
            str(self.db_path),
            check_same_thread=False  # Safe for our single-user use case
        )
        self._conn.row_factory = sqlite3.Row
        
        # Apply PRAGMA settings
        self._conn.execute("PRAGMA journal_mode=WAL")
        self._conn.execute("PRAGMA foreign_keys=ON")
        self._conn.execute("PRAGMA busy_timeout=5000")
        self._conn.execute("PRAGMA cache_size=-8000")
        self._conn.execute("PRAGMA synchronous=NORMAL")
        self._conn.execute("PRAGMA temp_store=MEMORY")
        
        logger.info(f"Connected to database: {self.db_path}")
    
    def _run_migrations(self):
        """Run any pending database migrations."""
        migrator = Migrator(str(self.db_path))
        result = migrator.run_all_pending()
        
        if result["status"] == "success":
            logger.info(
                f"Migrations complete: {result['applied']} applied, "
                f"now at version {result.get('current_version', 'unknown')}"
            )
        elif result["status"] == "up_to_date":
            logger.info(f"Database schema up to date (v{migrator.get_current_version()})")
        else:
            logger.error(f"Migration failed: {result}")
        
        migrator.close()
    
    @contextmanager
    def transaction(self):
        """Context manager for database transactions."""
        try:
            yield self._conn
            self._conn.commit()
        except Exception:
            self._conn.rollback()
            raise
    
    def execute(self, query: str, params: tuple = ()) -> sqlite3.Cursor:
        """Execute a query and return cursor."""
        return self._conn.execute(query, params)
    
    def execute_many(self, query: str, params_list: list[tuple]) -> None:
        """Execute a query with multiple parameter sets."""
        self._conn.executemany(query, params_list)
        self._conn.commit()
    
    def fetch_one(self, query: str, params: tuple = ()) -> Optional[dict]:
        """Fetch single row as dictionary."""
        row = self._conn.execute(query, params).fetchone()
        return dict(row) if row else None
    
    def fetch_all(self, query: str, params: tuple = ()) -> list[dict]:
        """Fetch all rows as list of dictionaries."""
        rows = self._conn.execute(query, params).fetchall()
        return [dict(row) for row in rows]
    
    def commit(self):
        """Commit current transaction."""
        self._conn.commit()
    
    # ── Convenience Methods ────────────────────────────────
    
    def get_stats(self) -> dict:
        """Get database statistics."""
        row = self.fetch_one(Queries.GET_DATABASE_SIZE)
        
        # Get file size
        db_size_bytes = self.db_path.stat().st_size if self.db_path.exists() else 0
        db_size_mb = round(db_size_bytes / (1024 * 1024), 2)
        
        return {
            **row,
            "db_size_mb": db_size_mb,
            "db_path": str(self.db_path)
        }
    
    def check_integrity(self) -> bool:
        """Run integrity check on the database."""
        result = self.fetch_one(Queries.INTEGRITY_CHECK)
        is_ok = result and result.get("integrity_check") == "ok"
        if not is_ok:
            logger.error(f"Database integrity check failed: {result}")
        return is_ok
    
    def vacuum(self) -> None:
        """Compact the database file."""
        logger.info("Running VACUUM on database...")
        self._conn.execute(Queries.VACUUM_DATABASE)
        logger.info("VACUUM complete")
    
    def cleanup_expired(self) -> int:
        """Deactivate expired memories."""
        cursor = self._conn.execute(Queries.CLEANUP_EXPIRED_MEMORIES)
        count = cursor.rowcount
        self._conn.commit()
        if count > 0:
            logger.info(f"Cleaned up {count} expired memories")
        return count
    
    def backup(self, backup_path: str) -> bool:
        """Create a backup of the database."""
        try:
            backup_conn = sqlite3.connect(backup_path)
            self._conn.backup(backup_conn)
            backup_conn.close()
            logger.info(f"Database backed up to: {backup_path}")
            return True
        except Exception as e:
            logger.error(f"Backup failed: {e}")
            return False
    
    def close(self):
        """Close database connection."""
        if self._conn:
            self._conn.close()
            logger.info("Database connection closed")
```

### Rule 7: Backup and Recovery

```python
# File: backend/data/backup.py

import shutil
import logging
from datetime import datetime
from pathlib import Path

logger = logging.getLogger("mady.backup")

class BackupManager:
    """Handles database backup and recovery."""
    
    BACKUP_DIR = Path("backend/data/backups")
    MAX_BACKUPS = 10  # Keep last 10 backups
    
    def __init__(self, db_path: str = "backend/data/mady.db"):
        self.db_path = Path(db_path)
        self.BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    
    def create_backup(self, label: str = "") -> Path:
        """Create a timestamped backup of the database."""
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        suffix = f"_{label}" if label else ""
        backup_name = f"mady_backup_{timestamp}{suffix}.db"
        backup_path = self.BACKUP_DIR / backup_name
        
        try:
            shutil.copy2(self.db_path, backup_path)
            logger.info(f"✅ Backup created: {backup_path}")
            
            # Clean old backups
            self._cleanup_old_backups()
            
            return backup_path
        except Exception as e:
            logger.error(f"❌ Backup failed: {e}")
            raise
    
    def restore_backup(self, backup_path: str) -> bool:
        """Restore database from a backup file."""
        backup = Path(backup_path)
        
        if not backup.exists():
            logger.error(f"Backup file not found: {backup}")
            return False
        
        try:
            # Create safety backup of current database first
            safety = self.BACKUP_DIR / "pre_restore_safety.db"
            if self.db_path.exists():
                shutil.copy2(self.db_path, safety)
            
            # Restore
            shutil.copy2(backup, self.db_path)
            logger.info(f"✅ Database restored from: {backup}")
            return True
        except Exception as e:
            logger.error(f"❌ Restore failed: {e}")
            return False
    
    def list_backups(self) -> list[dict]:
        """List all available backups."""
        backups = []
        for f in sorted(self.BACKUP_DIR.glob("mady_backup_*.db"), reverse=True):
            backups.append({
                "path": str(f),
                "name": f.name,
                "size_mb": round(f.stat().st_size / (1024 * 1024), 2),
                "created": datetime.fromtimestamp(f.stat().st_mtime).isoformat()
            })
        return backups
    
    def _cleanup_old_backups(self):
        """Remove old backups exceeding MAX_BACKUPS."""
        backups = sorted(
            self.BACKUP_DIR.glob("mady_backup_*.db"),
            key=lambda f: f.stat().st_mtime,
            reverse=True
        )
        
        for old_backup in backups[self.MAX_BACKUPS:]:
            old_backup.unlink()
            logger.info(f"Removed old backup: {old_backup.name}")
```

---

## Handoff

### Receives From
| Source | What | Purpose |
|--------|------|---------|
| **Memory Engineer** | Schema requirements, query needs | Design tables & queries |
| **API Engineer** | Data access patterns | Optimize queries |
| **System** | Migration triggers | Schema updates |

### Sends To
| Target | What | Purpose |
|--------|------|---------|
| **Memory Engineer** | Database interface, query helpers | Data access layer |
| **API Engineer** | Connection status, stats | Health checks |
| **Backup System** | Backup files | Data safety |

### Key Files
```
backend/
├── data/
│   ├── database.py             # Database class — main interface
│   ├── queries.py              # Query pattern library
│   ├── schema.sql              # Complete schema definition
│   ├── backup.py               # Backup & recovery manager
│   ├── mady.db                 # SQLite database (auto-created)
│   ├── migrations/
│   │   ├── migrator.py         # Migration runner
│   │   ├── 001_initial.sql     # Initial schema
│   │   ├── 002_add_fts.sql     # Full-text search
│   │   └── ...                 # Future migrations
│   ├── backups/                # Backup files
│   └── seeds/
│       └── default_settings.json
└── memory/                     # (Uses Database via data layer)
    ├── long_term.py            # Uses database.py
    └── ...
```

---

## Examples

### Example 1: Full-Text Memory Search

```python
# Search for memories about "React project"
db = Database()

results = db.fetch_all(
    Queries.SEARCH_MEMORIES_FTS,
    ("React project", "default_user", 5)
)

# Results:
# [
#   {"content": "User was working on React e-commerce project", "rank": -2.3},
#   {"content": "User completed React tutorial last week", "rank": -1.8},
#   {"content": "User prefers React over Vue", "rank": -1.2}
# ]
```

### Example 2: Tag-Based Search with JSON

```python
# Find all memories tagged with "coding"
results = db.fetch_all(
    Queries.GET_MEMORIES_BY_TAG,
    ("default_user", "coding", 10)
)
# Uses SQLite JSON functions to search within the tags array
```

### Example 3: Running Migrations

```python
# On application startup
db = Database()  # Automatically runs pending migrations

# Manually check migration status
migrator = Migrator("backend/data/mady.db")
print(f"Current version: {migrator.get_current_version()}")
print(f"Pending: {len(migrator.get_pending_migrations())}")
```

### Example 4: Database Backup Before Update

```python
# Before a major schema change
backup_mgr = BackupManager()

# Create labeled backup
backup_path = backup_mgr.create_backup("before_v2_migration")
print(f"Backup saved: {backup_path}")

# List all backups
for b in backup_mgr.list_backups():
    print(f"  {b['name']} — {b['size_mb']}MB — {b['created']}")

# If something goes wrong:
backup_mgr.restore_backup(str(backup_path))
```

### Example 5: User Stats Query

```python
# Get comprehensive user statistics
stats = db.fetch_one(Queries.GET_USER_STATS, ("default_user",))

# Returns:
# {
#     "interaction_count": 47,
#     "total_messages": 312,
#     "first_seen": "2026-06-01T10:30:00",
#     "last_seen": "2026-06-09T10:45:00",
#     "total_conversations": 15,
#     "total_memories": 28,
#     "facts_count": 12,
#     "achievements_count": 5
# }
```

### Example 6: Emotion Analytics

```python
# Get emotion distribution for a conversation
emotions = db.fetch_all(
    Queries.GET_EMOTION_DISTRIBUTION,
    ("conv_abc123",)
)

# Returns:
# [
#     {"emotion": "happy", "count": 8, "avg_intensity": 0.72},
#     {"emotion": "thinking", "count": 5, "avg_intensity": 0.55},
#     {"emotion": "caring", "count": 3, "avg_intensity": 0.68},
#     {"emotion": "excited", "count": 2, "avg_intensity": 0.85}
# ]
```

---

## Performance Notes

```
QUERY PERFORMANCE GUIDELINES:
━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. FTS5 queries: < 5ms for typical memory searches
2. Indexed lookups: < 1ms for primary key / indexed columns
3. JSON operations: < 10ms for json_each on small arrays
4. Full table scans: AVOID — always use indexes
5. VACUUM: Run weekly or when database > 50MB
6. WAL checkpoint: Automatic, but manual checkpoint after bulk writes

EXPECTED DATABASE SIZE:
━━━━━━━━━━━━━━━━━━━━━
- 100 conversations, 1000 messages: ~2-5 MB
- 1000 conversations, 10000 messages: ~20-50 MB
- FTS index adds ~30% overhead
- Backups: ~same size as main database
```

---

> **Note**: All data in this database is local to the user's machine. No data is ever sent to external servers. This is a core privacy guarantee of MadyAI. The database file (`mady.db`) should be excluded from any version control or cloud sync to protect user privacy.

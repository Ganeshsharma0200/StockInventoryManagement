"""
Memory module.
Handles storing and retrieving contextual information and command history.
"""
import os
import json
import time
import logging
from datetime import datetime
from typing import Dict, Any, List, Optional
import sqlite3

logger = logging.getLogger(__name__)

class Memory:
    """Stores context and history information for the AI desktop agent."""
    
    def __init__(self, db_path: Optional[str] = None):
        """
        Initialize the memory module.
        
        Args:
            db_path: Optional path to SQLite database file
        """
        # Set default database path if not provided
        if db_path is None:
            user_dir = os.path.expanduser("~")
            db_dir = os.path.join(user_dir, "AI_Assistant_Data")
            
            # Ensure the directory exists
            if not os.path.exists(db_dir):
                os.makedirs(db_dir)
                
            db_path = os.path.join(db_dir, "assistant_memory.db")
        
        self.db_path = db_path
        self._initialize_database()
        
        # In-memory command history for current session
        self.command_history = []
        self.session_id = datetime.now().strftime("%Y%m%d_%H%M%S")
        
        logger.info(f"Memory initialized with database: {self.db_path}")
    
    def _initialize_database(self) -> None:
        """Initialize the SQLite database with required tables."""
        try:
            # Connect to database
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Create command history table
            cursor.execute('''
            CREATE TABLE IF NOT EXISTS command_history (
                id INTEGER PRIMARY KEY,
                timestamp TEXT,
                session_id TEXT,
                command TEXT,
                processed INTEGER DEFAULT 0
            )
            ''')
            
            # Create executed commands table
            cursor.execute('''
            CREATE TABLE IF NOT EXISTS executed_commands (
                id INTEGER PRIMARY KEY,
                timestamp TEXT,
                session_id TEXT,
                command_type TEXT,
                command TEXT,
                parameters TEXT,
                result TEXT,
                success INTEGER
            )
            ''')
            
            # Create context table
            cursor.execute('''
            CREATE TABLE IF NOT EXISTS context (
                key TEXT PRIMARY KEY,
                value TEXT,
                timestamp TEXT
            )
            ''')
            
            conn.commit()
            conn.close()
            
        except Exception as e:
            logger.error(f"Error initializing database: {str(e)}", exc_info=True)
            # Fall back to in-memory only if database can't be created
            logger.warning("Using in-memory storage only")
    
    def add_command_to_history(self, command: str) -> None:
        """
        Add a command to the history.
        
        Args:
            command: The command text
        """
        timestamp = datetime.now().isoformat()
        
        # Add to in-memory history
        self.command_history.append({
            "timestamp": timestamp,
            "command": command
        })
        
        try:
            # Add to database
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            cursor.execute(
                "INSERT INTO command_history (timestamp, session_id, command) VALUES (?, ?, ?)",
                (timestamp, self.session_id, command)
            )
            
            conn.commit()
            conn.close()
            
        except Exception as e:
            logger.error(f"Error adding command to history: {str(e)}", exc_info=True)
    
    def get_command_history(self, limit: int = 10) -> List[Dict[str, Any]]:
        """
        Get recent command history.
        
        Args:
            limit: Maximum number of commands to return
            
        Returns:
            List of command history entries
        """
        try:
            conn = sqlite3.connect(self.db_path)
            conn.row_factory = sqlite3.Row  # Return rows as dictionaries
            cursor = conn.cursor()
            
            cursor.execute(
                "SELECT timestamp, command FROM command_history ORDER BY timestamp DESC LIMIT ?",
                (limit,)
            )
            
            history = [dict(row) for row in cursor.fetchall()]
            conn.close()
            
            return history
            
        except Exception as e:
            logger.error(f"Error getting command history: {str(e)}", exc_info=True)
            # Fall back to in-memory history
            return self.command_history[-limit:] if self.command_history else []
    
    def add_executed_command(self, command_data: Dict[str, Any], result: Dict[str, Any]) -> None:
        """
        Add an executed command to the history.
        
        Args:
            command_data: The command data
            result: The execution result
        """
        timestamp = datetime.now().isoformat()
        
        try:
            # Add to database
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Convert dictionaries to JSON strings
            parameters_json = json.dumps(command_data.get('parameters', {}))
            result_json = json.dumps(result)
            
            cursor.execute(
                """
                INSERT INTO executed_commands 
                (timestamp, session_id, command_type, command, parameters, result, success)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    timestamp,
                    self.session_id,
                    command_data.get('action_type', 'unknown'),
                    command_data.get('command', 'unknown'),
                    parameters_json,
                    result_json,
                    1 if result.get('success', False) else 0
                )
            )
            
            conn.commit()
            conn.close()
            
        except Exception as e:
            logger.error(f"Error adding executed command: {str(e)}", exc_info=True)
    
    def set_context(self, key: str, value: Any) -> bool:
        """
        Set a context value.
        
        Args:
            key: Context key
            value: Context value
            
        Returns:
            True if successful, False otherwise
        """
        timestamp = datetime.now().isoformat()
        
        try:
            # Convert value to JSON string
            value_json = json.dumps(value)
            
            # Store in database
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            cursor.execute(
                "INSERT OR REPLACE INTO context (key, value, timestamp) VALUES (?, ?, ?)",
                (key, value_json, timestamp)
            )
            
            conn.commit()
            conn.close()
            
            return True
            
        except Exception as e:
            logger.error(f"Error setting context: {str(e)}", exc_info=True)
            return False
    
    def get_context(self, key: str) -> Optional[Any]:
        """
        Get a context value.
        
        Args:
            key: Context key
            
        Returns:
            The context value or None if not found
        """
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            cursor.execute("SELECT value FROM context WHERE key = ?", (key,))
            result = cursor.fetchone()
            
            conn.close()
            
            if result:
                # Parse JSON string back to value
                return json.loads(result[0])
            else:
                return None
                
        except Exception as e:
            logger.error(f"Error getting context: {str(e)}", exc_info=True)
            return None
    
    def clear_context(self, key: Optional[str] = None) -> bool:
        """
        Clear context values.
        
        Args:
            key: Optional key to clear specific context value, or None to clear all
            
        Returns:
            True if successful, False otherwise
        """
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            if key:
                cursor.execute("DELETE FROM context WHERE key = ?", (key,))
            else:
                cursor.execute("DELETE FROM context")
            
            conn.commit()
            conn.close()
            
            return True
            
        except Exception as e:
            logger.error(f"Error clearing context: {str(e)}", exc_info=True)
            return False

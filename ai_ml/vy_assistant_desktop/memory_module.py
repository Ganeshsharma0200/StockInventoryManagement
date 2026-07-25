"""
Memory module for AI Desktop Assistant.
Handles storing and retrieving user data, command history, and session context.
"""
import os
import json
import time
import logging
from typing import Dict, Any, List, Optional, Union
import sqlite3

# Set up logging
logging.basicConfig(level=logging.INFO, 
                   format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class MemoryModule:
    """Memory module for storing user data and command history."""
    
    def __init__(self, db_path: Optional[str] = None):
        """
        Initialize the memory module.
        
        Args:
            db_path: Optional path to the SQLite database file
        """
        if db_path is None:
            # Use default path in the same directory as this file
            self.db_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 
                                      "memory.db")
        else:
            self.db_path = db_path
        
        self.conn = None
        self.cursor = None
        
        # Initialize the database
        self._initialize_database()
        
        # In-memory cache for session context
        self.session_context = {}
        
        logger.info(f"Memory module initialized with database at {self.db_path}")
    
    def _initialize_database(self) -> None:
        """Initialize the SQLite database with required tables."""
        try:
            self.conn = sqlite3.connect(self.db_path)
            self.cursor = self.conn.cursor()
            
            # Create command history table
            self.cursor.execute('''
                CREATE TABLE IF NOT EXISTS command_history (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    timestamp TEXT NOT NULL,
                    command TEXT NOT NULL,
                    action_type TEXT,
                    success INTEGER,
                    result_summary TEXT
                )
            ''')
            
            # Create user data table
            self.cursor.execute('''
                CREATE TABLE IF NOT EXISTS user_data (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    key TEXT UNIQUE NOT NULL,
                    value TEXT NOT NULL,
                    data_type TEXT NOT NULL,
                    timestamp TEXT NOT NULL,
                    expires_at TEXT
                )
            ''')
            
            # Create preferences table
            self.cursor.execute('''
                CREATE TABLE IF NOT EXISTS preferences (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    key TEXT UNIQUE NOT NULL,
                    value TEXT NOT NULL,
                    timestamp TEXT NOT NULL
                )
            ''')
            
            # Create applications table for app-specific data
            self.cursor.execute('''
                CREATE TABLE IF NOT EXISTS applications (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    app_name TEXT UNIQUE NOT NULL,
                    app_path TEXT,
                    last_used TEXT,
                    usage_count INTEGER DEFAULT 0
                )
            ''')
            
            # Create scheduled tasks table
            self.cursor.execute('''
                CREATE TABLE IF NOT EXISTS scheduled_tasks (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    task_name TEXT NOT NULL,
                    command TEXT NOT NULL,
                    schedule TEXT NOT NULL,
                    last_run TEXT,
                    enabled INTEGER DEFAULT 1
                )
            ''')
            
            self.conn.commit()
            logger.debug("Database initialized successfully")
            
        except sqlite3.Error as e:
            logger.error(f"Database initialization error: {str(e)}")
            # If we can't initialize the database, continue with in-memory storage only
            if self.conn:
                self.conn.close()
            self.conn = None
            self.cursor = None
    
    def _close_connection(self) -> None:
        """Close the database connection."""
        if self.conn:
            self.conn.close()
            self.conn = None
            self.cursor = None
    
    def _ensure_connection(self) -> bool:
        """Ensure the database connection is open."""
        if self.conn is None:
            try:
                self.conn = sqlite3.connect(self.db_path)
                self.cursor = self.conn.cursor()
                return True
            except sqlite3.Error as e:
                logger.error(f"Database connection error: {str(e)}")
                return False
        return True
    
    def add_command_to_history(self, command: str, action_type: Optional[str] = None,
                             success: Optional[bool] = None, 
                             result_summary: Optional[str] = None) -> bool:
        """
        Add a command to the history.
        
        Args:
            command: The command text
            action_type: Optional action type (automation, system, etc.)
            success: Optional success flag
            result_summary: Optional summary of the result
            
        Returns:
            True if successful, False otherwise
        """
        if not self._ensure_connection():
            logger.warning("Failed to add command to history: no database connection")
            return False
        
        try:
            timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
            
            self.cursor.execute(
                "INSERT INTO command_history (timestamp, command, action_type, success, result_summary) VALUES (?, ?, ?, ?, ?)",
                (timestamp, command, action_type, 
                 1 if success else 0 if success is not None else None, 
                 result_summary)
            )
            
            self.conn.commit()
            logger.debug(f"Command added to history: {command}")
            return True
            
        except sqlite3.Error as e:
            logger.error(f"Error adding command to history: {str(e)}")
            return False
    
    def get_command_history(self, limit: int = 10) -> List[Dict[str, Any]]:
        """
        Get recent command history.
        
        Args:
            limit: Maximum number of commands to return
            
        Returns:
            List of command history entries
        """
        if not self._ensure_connection():
            logger.warning("Failed to get command history: no database connection")
            return []
        
        try:
            self.cursor.execute(
                "SELECT timestamp, command, action_type, success, result_summary FROM command_history ORDER BY id DESC LIMIT ?",
                (limit,)
            )
            
            rows = self.cursor.fetchall()
            
            history = []
            for row in rows:
                timestamp, command, action_type, success, result_summary = row
                history.append({
                    "timestamp": timestamp,
                    "command": command,
                    "action_type": action_type,
                    "success": bool(success) if success is not None else None,
                    "result_summary": result_summary
                })
            
            return history
            
        except sqlite3.Error as e:
            logger.error(f"Error getting command history: {str(e)}")
            return []
    
    def set_user_data(self, key: str, value: Any, 
                    data_type: str = "string", 
                    expires_at: Optional[str] = None) -> bool:
        """
        Set a user data value.
        
        Args:
            key: The data key
            value: The data value
            data_type: The data type (string, number, boolean, object)
            expires_at: Optional expiration timestamp
            
        Returns:
            True if successful, False otherwise
        """
        if not self._ensure_connection():
            logger.warning(f"Failed to set user data for key {key}: no database connection")
            return False
        
        try:
            timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
            
            # Convert value to JSON string if it's not a string
            if data_type == "object" or not isinstance(value, str):
                value = json.dumps(value)
            
            self.cursor.execute(
                "INSERT OR REPLACE INTO user_data (key, value, data_type, timestamp, expires_at) VALUES (?, ?, ?, ?, ?)",
                (key, value, data_type, timestamp, expires_at)
            )
            
            self.conn.commit()
            logger.debug(f"User data set: {key}={value}")
            return True
            
        except sqlite3.Error as e:
            logger.error(f"Error setting user data: {str(e)}")
            return False
        except Exception as e:
            logger.error(f"Error setting user data (non-DB error): {str(e)}")
            return False
    
    def get_user_data(self, key: str) -> Optional[Any]:
        """
        Get a user data value.
        
        Args:
            key: The data key
            
        Returns:
            The data value or None if not found or expired
        """
        if not self._ensure_connection():
            logger.warning(f"Failed to get user data for key {key}: no database connection")
            return None
        
        try:
            current_time = time.strftime("%Y-%m-%d %H:%M:%S")
            
            self.cursor.execute(
                "SELECT value, data_type, expires_at FROM user_data WHERE key = ? AND (expires_at IS NULL OR expires_at > ?)",
                (key, current_time)
            )
            
            row = self.cursor.fetchone()
            
            if row:
                value, data_type, expires_at = row
                
                # Convert JSON string back to object if necessary
                if data_type == "object":
                    return json.loads(value)
                elif data_type == "number":
                    return float(value)
                elif data_type == "boolean":
                    return value.lower() == "true"
                else:
                    return value
            
            return None
            
        except sqlite3.Error as e:
            logger.error(f"Error getting user data: {str(e)}")
            return None
        except json.JSONDecodeError as e:
            logger.error(f"Error decoding JSON user data: {str(e)}")
            return None
    
    def delete_user_data(self, key: str) -> bool:
        """
        Delete a user data value.
        
        Args:
            key: The data key
            
        Returns:
            True if successful, False otherwise
        """
        if not self._ensure_connection():
            logger.warning(f"Failed to delete user data for key {key}: no database connection")
            return False
        
        try:
            self.cursor.execute(
                "DELETE FROM user_data WHERE key = ?",
                (key,)
            )
            
            self.conn.commit()
            logger.debug(f"User data deleted: {key}")
            return True
            
        except sqlite3.Error as e:
            logger.error(f"Error deleting user data: {str(e)}")
            return False
    
    def set_preference(self, key: str, value: Any) -> bool:
        """
        Set a preference value.
        
        Args:
            key: The preference key
            value: The preference value
            
        Returns:
            True if successful, False otherwise
        """
        if not self._ensure_connection():
            logger.warning(f"Failed to set preference for key {key}: no database connection")
            return False
        
        try:
            timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
            
            # Convert value to string if necessary
            if not isinstance(value, str):
                value = json.dumps(value)
            
            self.cursor.execute(
                "INSERT OR REPLACE INTO preferences (key, value, timestamp) VALUES (?, ?, ?)",
                (key, value, timestamp)
            )
            
            self.conn.commit()
            logger.debug(f"Preference set: {key}={value}")
            return True
            
        except sqlite3.Error as e:
            logger.error(f"Error setting preference: {str(e)}")
            return False
        except Exception as e:
            logger.error(f"Error setting preference (non-DB error): {str(e)}")
            return False
    
    def get_preference(self, key: str, default_value: Any = None) -> Any:
        """
        Get a preference value.
        
        Args:
            key: The preference key
            default_value: Default value to return if preference not found
            
        Returns:
            The preference value or default_value if not found
        """
        if not self._ensure_connection():
            logger.warning(f"Failed to get preference for key {key}: no database connection")
            return default_value
        
        try:
            self.cursor.execute(
                "SELECT value FROM preferences WHERE key = ?",
                (key,)
            )
            
            row = self.cursor.fetchone()
            
            if row:
                value = row[0]
                
                # Try to parse as JSON, if it fails return as string
                try:
                    return json.loads(value)
                except json.JSONDecodeError:
                    return value
            
            return default_value
            
        except sqlite3.Error as e:
            logger.error(f"Error getting preference: {str(e)}")
            return default_value
    
    def update_application_usage(self, app_name: str, app_path: Optional[str] = None) -> bool:
        """
        Update application usage statistics.
        
        Args:
            app_name: The application name
            app_path: Optional application path
            
        Returns:
            True if successful, False otherwise
        """
        if not self._ensure_connection():
            logger.warning(f"Failed to update application usage for {app_name}: no database connection")
            return False
        
        try:
            timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
            
            # Check if the application exists
            self.cursor.execute(
                "SELECT id FROM applications WHERE app_name = ?",
                (app_name,)
            )
            
            row = self.cursor.fetchone()
            
            if row:
                # Update existing application
                self.cursor.execute(
                    "UPDATE applications SET last_used = ?, usage_count = usage_count + 1 WHERE app_name = ?",
                    (timestamp, app_name)
                )
            else:
                # Insert new application
                self.cursor.execute(
                    "INSERT INTO applications (app_name, app_path, last_used, usage_count) VALUES (?, ?, ?, 1)",
                    (app_name, app_path, timestamp)
                )
            
            self.conn.commit()
            logger.debug(f"Application usage updated: {app_name}")
            return True
            
        except sqlite3.Error as e:
            logger.error(f"Error updating application usage: {str(e)}")
            return False
    
    def get_frequently_used_applications(self, limit: int = 5) -> List[Dict[str, Any]]:
        """
        Get frequently used applications.
        
        Args:
            limit: Maximum number of applications to return
            
        Returns:
            List of application entries ordered by usage count
        """
        if not self._ensure_connection():
            logger.warning("Failed to get frequently used applications: no database connection")
            return []
        
        try:
            self.cursor.execute(
                "SELECT app_name, app_path, last_used, usage_count FROM applications ORDER BY usage_count DESC LIMIT ?",
                (limit,)
            )
            
            rows = self.cursor.fetchall()
            
            applications = []
            for row in rows:
                app_name, app_path, last_used, usage_count = row
                applications.append({
                    "app_name": app_name,
                    "app_path": app_path,
                    "last_used": last_used,
                    "usage_count": usage_count
                })
            
            return applications
            
        except sqlite3.Error as e:
            logger.error(f"Error getting frequently used applications: {str(e)}")
            return []
    
    def add_scheduled_task(self, task_name: str, command: str, 
                         schedule: str) -> bool:
        """
        Add a scheduled task.
        
        Args:
            task_name: The task name
            command: The command to execute
            schedule: The schedule expression (cron format)
            
        Returns:
            True if successful, False otherwise
        """
        if not self._ensure_connection():
            logger.warning(f"Failed to add scheduled task {task_name}: no database connection")
            return False
        
        try:
            self.cursor.execute(
                "INSERT INTO scheduled_tasks (task_name, command, schedule, enabled) VALUES (?, ?, ?, 1)",
                (task_name, command, schedule)
            )
            
            self.conn.commit()
            logger.debug(f"Scheduled task added: {task_name} ({schedule})")
            return True
            
        except sqlite3.Error as e:
            logger.error(f"Error adding scheduled task: {str(e)}")
            return False
    
    def get_scheduled_tasks(self) -> List[Dict[str, Any]]:
        """
        Get all scheduled tasks.
        
        Returns:
            List of scheduled task entries
        """
        if not self._ensure_connection():
            logger.warning("Failed to get scheduled tasks: no database connection")
            return []
        
        try:
            self.cursor.execute(
                "SELECT id, task_name, command, schedule, last_run, enabled FROM scheduled_tasks"
            )
            
            rows = self.cursor.fetchall()
            
            tasks = []
            for row in rows:
                id, task_name, command, schedule, last_run, enabled = row
                tasks.append({
                    "id": id,
                    "task_name": task_name,
                    "command": command,
                    "schedule": schedule,
                    "last_run": last_run,
                    "enabled": bool(enabled)
                })
            
            return tasks
            
        except sqlite3.Error as e:
            logger.error(f"Error getting scheduled tasks: {str(e)}")
            return []
    
    def update_task_last_run(self, task_id: int) -> bool:
        """
        Update the last run time of a scheduled task.
        
        Args:
            task_id: The task ID
            
        Returns:
            True if successful, False otherwise
        """
        if not self._ensure_connection():
            logger.warning(f"Failed to update last run time for task {task_id}: no database connection")
            return False
        
        try:
            timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
            
            self.cursor.execute(
                "UPDATE scheduled_tasks SET last_run = ? WHERE id = ?",
                (timestamp, task_id)
            )
            
            self.conn.commit()
            logger.debug(f"Task last run time updated: {task_id}")
            return True
            
        except sqlite3.Error as e:
            logger.error(f"Error updating task last run time: {str(e)}")
            return False
    
    def enable_disable_task(self, task_id: int, enabled: bool) -> bool:
        """
        Enable or disable a scheduled task.
        
        Args:
            task_id: The task ID
            enabled: Whether the task should be enabled
            
        Returns:
            True if successful, False otherwise
        """
        if not self._ensure_connection():
            logger.warning(f"Failed to {'enable' if enabled else 'disable'} task {task_id}: no database connection")
            return False
        
        try:
            self.cursor.execute(
                "UPDATE scheduled_tasks SET enabled = ? WHERE id = ?",
                (1 if enabled else 0, task_id)
            )
            
            self.conn.commit()
            logger.debug(f"Task {'enabled' if enabled else 'disabled'}: {task_id}")
            return True
            
        except sqlite3.Error as e:
            logger.error(f"Error {'enabling' if enabled else 'disabling'} task: {str(e)}")
            return False
    
    def set_session_context(self, key: str, value: Any) -> None:
        """
        Set a session context value (in-memory only).
        
        Args:
            key: The context key
            value: The context value
        """
        self.session_context[key] = value
        logger.debug(f"Session context set: {key}")
    
    def get_session_context(self, key: str, default_value: Any = None) -> Any:
        """
        Get a session context value (in-memory only).
        
        Args:
            key: The context key
            default_value: Default value to return if context not found
            
        Returns:
            The context value or default_value if not found
        """
        return self.session_context.get(key, default_value)
    
    def clear_session_context(self) -> None:
        """Clear all session context values (in-memory only)."""
        self.session_context.clear()
        logger.debug("Session context cleared")
    
    def __del__(self):
        """Clean up database connection when object is destroyed."""
        self._close_connection()
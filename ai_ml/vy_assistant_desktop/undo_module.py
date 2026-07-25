"""
Undo module for AI Desktop Assistant.
Provides the ability to undo previous actions.
"""
import os
import logging
import time
import json
from typing import Dict, Any, List, Optional, Tuple
import pickle
import base64
from PIL import Image, ImageGrab

# Set up logging
logging.basicConfig(level=logging.INFO, 
                   format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class UndoModule:
    """Module for tracking and undoing actions."""
    
    def __init__(self, max_history: int = 20):
        """
        Initialize the undo module.
        
        Args:
            max_history: Maximum number of actions to keep in history
        """
        self.max_history = max_history
        self.action_history = []
        self.undo_stack = []
        self.cache_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "undo_cache")
        
        # Create cache directory if it doesn't exist
        if not os.path.exists(self.cache_dir):
            os.makedirs(self.cache_dir)
        
        logger.info(f"Undo module initialized with max_history={max_history}")
    
    def record_action(self, action_data: Dict[str, Any], before_state: Any = None, after_state: Any = None) -> None:
        """
        Record an action for potential undo.
        
        Args:
            action_data: Information about the action
            before_state: Optional state before the action
            after_state: Optional state after the action
        """
        timestamp = time.time()
        
        # Save screenshots to disk if they are PIL Images
        before_screenshot_path = None
        after_screenshot_path = None
        
        if isinstance(before_state, Image.Image):
            before_screenshot_path = os.path.join(
                self.cache_dir, f"before_{timestamp}_{hash(str(action_data))}.png"
            )
            before_state.save(before_screenshot_path)
            before_state = before_screenshot_path
        
        if isinstance(after_state, Image.Image):
            after_screenshot_path = os.path.join(
                self.cache_dir, f"after_{timestamp}_{hash(str(action_data))}.png"
            )
            after_state.save(after_screenshot_path)
            after_state = after_screenshot_path
        
        # Create the action record
        action_record = {
            "timestamp": timestamp,
            "action": action_data,
            "before_state": before_state,
            "after_state": after_state,
            "undoable": self._is_undoable(action_data)
        }
        
        # Add the action to the history
        self.action_history.append(action_record)
        
        # Add to undo stack if undoable
        if action_record["undoable"]:
            self.undo_stack.append(action_record)
        
        # Trim history if exceeds max_history
        while len(self.action_history) > self.max_history:
            old_record = self.action_history.pop(0)
            self._clean_up_record(old_record)
        
        # Trim undo stack if exceeds max_history
        while len(self.undo_stack) > self.max_history:
            old_record = self.undo_stack.pop(0)
            # No need to clean up as it's still in action_history
        
        logger.debug(f"Recorded action: {action_data.get('description', 'Unknown action')}")
    
    def undo_last_action(self) -> Dict[str, Any]:
        """
        Undo the last undoable action.
        
        Returns:
            Result dictionary with success status and message
        """
        if not self.undo_stack:
            return {
                "success": False,
                "message": "Nothing to undo"
            }
        
        # Get the last undoable action
        action_record = self.undo_stack.pop()
        
        # Generate the undo action based on the original action
        undo_action = self._generate_undo_action(action_record)
        
        if undo_action:
            return {
                "success": True,
                "message": f"Undoing: {action_record['action'].get('description', 'Unknown action')}",
                "undo_action": undo_action,
                "original_action": action_record['action']
            }
        else:
            return {
                "success": False,
                "message": f"Cannot undo: {action_record['action'].get('description', 'Unknown action')}"
            }
    
    def get_action_history(self, limit: Optional[int] = None) -> List[Dict[str, Any]]:
        """
        Get the action history.
        
        Args:
            limit: Optional limit on number of actions to return
            
        Returns:
            List of action records (filtered to remove large state data)
        """
        if limit is None:
            history = self.action_history.copy()
        else:
            history = self.action_history[-limit:]
        
        # Remove large state data to make it more displayable
        return [
            {
                "timestamp": record["timestamp"],
                "action": record["action"],
                "undoable": record["undoable"],
                "has_before_state": record["before_state"] is not None,
                "has_after_state": record["after_state"] is not None
            }
            for record in history
        ]
    
    def can_undo(self) -> bool:
        """
        Check if there are actions that can be undone.
        
        Returns:
            True if there are undoable actions, False otherwise
        """
        return len(self.undo_stack) > 0
    
    def _is_undoable(self, action_data: Dict[str, Any]) -> bool:
        """
        Check if an action is undoable.
        
        Args:
            action_data: Action data dictionary
            
        Returns:
            True if the action is undoable, False otherwise
        """
        action_type = action_data.get("action_type")
        command = action_data.get("command")
        
        # List of undoable action types and commands
        undoable_actions = {
            "automation": ["click", "double_click", "right_click", "type_text", "press_key"],
            "system": ["open_app"],
            "memory": ["remember"]
        }
        
        # Check if this action type and command are in the undoable list
        if action_type in undoable_actions and command in undoable_actions[action_type]:
            return True
        
        return False
    
    def _generate_undo_action(self, action_record: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """
        Generate an undo action for a given action record.
        
        Args:
            action_record: The action record to undo
            
        Returns:
            Undo action dictionary, or None if cannot generate undo
        """
        original_action = action_record["action"]
        action_type = original_action.get("action_type")
        command = original_action.get("command")
        parameters = original_action.get("parameters", {})
        
        if action_type == "automation":
            if command == "click" or command == "double_click" or command == "right_click":
                # For clicks, an undo might be a click at the same position
                # (this is application-dependent, so might not work perfectly)
                return {
                    "action_type": "automation",
                    "command": "click",
                    "parameters": parameters,  # Same parameters as original click
                    "description": f"Undo: {original_action.get('description', 'click')}"
                }
            
            elif command == "type_text":
                # For typed text, undo might be backspace or delete
                # Count the characters typed
                text = parameters.get("text", "")
                backspace_count = len(text)
                
                if backspace_count > 0:
                    return {
                        "action_type": "automation",
                        "command": "press_key",
                        "parameters": {
                            "key": "backspace",
                            "repeat": backspace_count
                        },
                        "description": f"Undo: Delete {backspace_count} characters"
                    }
            
            elif command == "press_key":
                # For key presses, undo might be pressing Ctrl+Z
                return {
                    "action_type": "automation",
                    "command": "press_key",
                    "parameters": {
                        "keys": ["ctrl", "z"]
                    },
                    "description": "Undo: Press Ctrl+Z"
                }
        
        elif action_type == "system":
            if command == "open_app":
                # For opening apps, undo would be closing the app
                app_name = parameters.get("app_name", "")
                
                if app_name:
                    return {
                        "action_type": "system",
                        "command": "close_app",
                        "parameters": {
                            "app_name": app_name
                        },
                        "description": f"Undo: Close {app_name}"
                    }
        
        elif action_type == "memory":
            if command == "remember":
                # For remember, undo would be forget
                key = parameters.get("key", "")
                
                if key:
                    return {
                        "action_type": "memory",
                        "command": "forget",
                        "parameters": {
                            "key": key
                        },
                        "description": f"Undo: Forget {key}"
                    }
        
        # If we get here, we couldn't generate an undo action
        logger.warning(f"Could not generate undo action for: {command}")
        return None
    
    def _clean_up_record(self, record: Dict[str, Any]) -> None:
        """
        Clean up resources associated with an action record.
        
        Args:
            record: Action record to clean up
        """
        # Clean up screenshots
        for state_key in ["before_state", "after_state"]:
            state = record.get(state_key)
            
            if isinstance(state, str) and state.startswith(self.cache_dir) and os.path.exists(state):
                try:
                    os.remove(state)
                    logger.debug(f"Removed cache file: {state}")
                except Exception as e:
                    logger.warning(f"Failed to remove cache file {state}: {str(e)}")
    
    def clear_history(self) -> None:
        """Clear all action history and undo stack."""
        # Clean up all resources
        for record in self.action_history:
            self._clean_up_record(record)
        
        # Clear the lists
        self.action_history.clear()
        self.undo_stack.clear()
        
        logger.info("Cleared action history and undo stack")
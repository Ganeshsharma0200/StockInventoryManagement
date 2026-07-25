"""
Input executor module.
Handles text and keyboard input commands.
"""
import time
import logging
import platform
import keyboard
import pyautogui
from typing import Dict, Any, Optional, List, Union

from ..memory import Memory

logger = logging.getLogger(__name__)

class InputExecutor:
    """Executes text and keyboard input commands."""
    
    def __init__(self, memory: Memory):
        """
        Initialize the input executor.
        
        Args:
            memory: Memory instance for context and history
        """
        self.memory = memory
        
        # Configure PyAutoGUI settings
        pyautogui.PAUSE = 0.1  # Add a small pause between PyAutoGUI commands
        pyautogui.FAILSAFE = True  # Enable fail-safe feature
    
    def type_text(self, text: str, delay: float = 0.01) -> Dict[str, Any]:
        """
        Type text at the current cursor position.
        
        Args:
            text: Text to type
            delay: Delay between keystrokes in seconds
            
        Returns:
            Result dictionary
        """
        logger.info(f"Typing text: {text}")
        
        try:
            # Type the text with the specified delay
            pyautogui.write(text, interval=delay)
            
            return {
                "status": "success",
                "text": text,
                "characters_typed": len(text)
            }
            
        except Exception as e:
            logger.error(f"Error typing text: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Error typing text: {str(e)}"}
    
    def press_key(self, key: str) -> Dict[str, Any]:
        """
        Press a single key.
        
        Args:
            key: Key to press
            
        Returns:
            Result dictionary
        """
        logger.info(f"Pressing key: {key}")
        
        try:
            # Press the key
            pyautogui.press(key)
            
            return {
                "status": "success",
                "key": key
            }
            
        except Exception as e:
            logger.error(f"Error pressing key {key}: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Error pressing key {key}: {str(e)}"}
    
    def press_keys(self, keys: Union[List[str], str]) -> Dict[str, Any]:
        """
        Press a combination of keys simultaneously.
        
        Args:
            keys: List of keys or comma-separated string of keys to press
            
        Returns:
            Result dictionary
        """
        # Convert string to list if needed
        if isinstance(keys, str):
            keys = [key.strip() for key in keys.split(',')]
        
        logger.info(f"Pressing key combination: {keys}")
        
        try:
            # Press the key combination
            pyautogui.hotkey(*keys)
            
            return {
                "status": "success",
                "keys": keys
            }
            
        except Exception as e:
            logger.error(f"Error pressing keys {keys}: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Error pressing keys {keys}: {str(e)}"}
    
    def copy(self) -> Dict[str, Any]:
        """
        Perform copy operation (Ctrl+C).
        
        Returns:
            Result dictionary
        """
        logger.info("Performing copy operation")
        
        return self.press_keys(['ctrl', 'c'])
    
    def paste(self) -> Dict[str, Any]:
        """
        Perform paste operation (Ctrl+V).
        
        Returns:
            Result dictionary
        """
        logger.info("Performing paste operation")
        
        return self.press_keys(['ctrl', 'v'])
    
    def cut(self) -> Dict[str, Any]:
        """
        Perform cut operation (Ctrl+X).
        
        Returns:
            Result dictionary
        """
        logger.info("Performing cut operation")
        
        return self.press_keys(['ctrl', 'x'])
    
    def select_all(self) -> Dict[str, Any]:
        """
        Select all text (Ctrl+A).
        
        Returns:
            Result dictionary
        """
        logger.info("Performing select all operation")
        
        return self.press_keys(['ctrl', 'a'])
    
    def undo(self) -> Dict[str, Any]:
        """
        Perform undo operation (Ctrl+Z).
        
        Returns:
            Result dictionary
        """
        logger.info("Performing undo operation")
        
        return self.press_keys(['ctrl', 'z'])
    
    def redo(self) -> Dict[str, Any]:
        """
        Perform redo operation (Ctrl+Y).
        
        Returns:
            Result dictionary
        """
        logger.info("Performing redo operation")
        
        return self.press_keys(['ctrl', 'y'])
    
    def enter(self) -> Dict[str, Any]:
        """
        Press Enter key.
        
        Returns:
            Result dictionary
        """
        logger.info("Pressing Enter key")
        
        return self.press_key('enter')
    
    def tab(self) -> Dict[str, Any]:
        """
        Press Tab key.
        
        Returns:
            Result dictionary
        """
        logger.info("Pressing Tab key")
        
        return self.press_key('tab')
    
    def escape(self) -> Dict[str, Any]:
        """
        Press Escape key.
        
        Returns:
            Result dictionary
        """
        logger.info("Pressing Escape key")
        
        return self.press_key('escape')
    
    def backspace(self, count: int = 1) -> Dict[str, Any]:
        """
        Press Backspace key one or more times.
        
        Args:
            count: Number of times to press backspace
            
        Returns:
            Result dictionary
        """
        logger.info(f"Pressing Backspace key {count} times")
        
        try:
            # Press backspace the specified number of times
            for _ in range(count):
                pyautogui.press('backspace')
                time.sleep(0.05)  # Small delay between presses
            
            return {
                "status": "success",
                "key": "backspace",
                "count": count
            }
            
        except Exception as e:
            logger.error(f"Error pressing backspace: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Error pressing backspace: {str(e)}"}
    
    def delete(self, count: int = 1) -> Dict[str, Any]:
        """
        Press Delete key one or more times.
        
        Args:
            count: Number of times to press delete
            
        Returns:
            Result dictionary
        """
        logger.info(f"Pressing Delete key {count} times")
        
        try:
            # Press delete the specified number of times
            for _ in range(count):
                pyautogui.press('delete')
                time.sleep(0.05)  # Small delay between presses
            
            return {
                "status": "success",
                "key": "delete",
                "count": count
            }
            
        except Exception as e:
            logger.error(f"Error pressing delete: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Error pressing delete: {str(e)}"}
    
    def arrow_key(self, direction: str, count: int = 1) -> Dict[str, Any]:
        """
        Press an arrow key one or more times.
        
        Args:
            direction: Direction of arrow key (up, down, left, right)
            count: Number of times to press the key
            
        Returns:
            Result dictionary
        """
        logger.info(f"Pressing {direction} arrow key {count} times")
        
        valid_directions = {
            'up': 'up',
            'down': 'down',
            'left': 'left',
            'right': 'right'
        }
        
        # Check if direction is valid
        direction_lower = direction.lower()
        if direction_lower not in valid_directions:
            return {"status": "error", "message": f"Invalid arrow direction: {direction}"}
        
        try:
            # Press the arrow key the specified number of times
            key = valid_directions[direction_lower]
            for _ in range(count):
                pyautogui.press(key)
                time.sleep(0.05)  # Small delay between presses
            
            return {
                "status": "success",
                "key": key,
                "count": count
            }
            
        except Exception as e:
            logger.error(f"Error pressing arrow key: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Error pressing arrow key: {str(e)}"}

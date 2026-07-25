"""
Mouse executor module.
Handles mouse-related commands like clicking, moving, scrolling, etc.
"""
import time
import logging
import pyautogui
from typing import Dict, Any, Optional, Tuple, Union

from ..memory import Memory

logger = logging.getLogger(__name__)

class MouseExecutor:
    """Executes mouse-related commands."""
    
    def __init__(self, memory: Memory):
        """
        Initialize the mouse executor.
        
        Args:
            memory: Memory instance for context and history
        """
        self.memory = memory
        
        # Configure PyAutoGUI settings
        pyautogui.PAUSE = 0.1  # Add a small pause between PyAutoGUI commands
        pyautogui.FAILSAFE = True  # Enable fail-safe feature
        
        # Special target positions
        self.special_targets = {
            'start_menu': (0, pyautogui.size()[1] - 2),  # Bottom left corner (Windows Start)
            'desktop': (10, 10),  # Top left corner
            'taskbar': (pyautogui.size()[0] // 2, pyautogui.size()[1] - 2),  # Bottom center
            'close_button': (pyautogui.size()[0] - 10, 10),  # Top right corner
            'minimize_button': (pyautogui.size()[0] - 100, 10),  # Near top right
            'maximize_button': (pyautogui.size()[0] - 50, 10),  # Near top right
            'center': (pyautogui.size()[0] // 2, pyautogui.size()[1] // 2),  # Center of screen
        }
    
    def _resolve_position(self, target: Union[str, Dict[str, int], Tuple[int, int], None] = None) -> Tuple[int, int]:
        """
        Resolve a target to screen coordinates.
        
        Args:
            target: Target specification (special name, coordinates dict, or tuple)
            
        Returns:
            Tuple of (x, y) coordinates
        """
        # If no target specified, use current position
        if target is None:
            return pyautogui.position()
        
        # If target is a string (special target name)
        if isinstance(target, str):
            target_lower = target.lower()
            if target_lower in self.special_targets:
                return self.special_targets[target_lower]
            else:
                # Try to interpret common language for positions
                screen_width, screen_height = pyautogui.size()
                
                if target_lower in ['top left', 'upper left', 'top-left', 'upper-left']:
                    return (10, 10)
                elif target_lower in ['top right', 'upper right', 'top-right', 'upper-right']:
                    return (screen_width - 10, 10)
                elif target_lower in ['bottom left', 'lower left', 'bottom-left', 'lower-left']:
                    return (10, screen_height - 10)
                elif target_lower in ['bottom right', 'lower right', 'bottom-right', 'lower-right']:
                    return (screen_width - 10, screen_height - 10)
                elif target_lower in ['center', 'middle', 'middle of screen', 'center of screen']:
                    return (screen_width // 2, screen_height // 2)
                elif target_lower in ['top', 'top center', 'top-center', 'upper center', 'upper-center']:
                    return (screen_width // 2, 10)
                elif target_lower in ['bottom', 'bottom center', 'bottom-center', 'lower center', 'lower-center']:
                    return (screen_width // 2, screen_height - 10)
                elif target_lower in ['left', 'left center', 'left-center', 'center left', 'center-left']:
                    return (10, screen_height // 2)
                elif target_lower in ['right', 'right center', 'right-center', 'center right', 'center-right']:
                    return (screen_width - 10, screen_height // 2)
                
                # If we can't interpret the target name, use screen center
                logger.warning(f"Unknown target name: {target}, using screen center")
                return (screen_width // 2, screen_height // 2)
        
        # If target is a dictionary with 'x' and 'y' keys
        elif isinstance(target, dict) and 'x' in target and 'y' in target:
            return (int(target['x']), int(target['y']))
        
        # If target is a tuple or list with two numeric values
        elif isinstance(target, (tuple, list)) and len(target) == 2:
            return (int(target[0]), int(target[1]))
        
        # If we can't resolve the target, use current position
        logger.warning(f"Could not resolve target: {target}, using current position")
        return pyautogui.position()
    
    def move(self, target: Union[str, Dict[str, int], Tuple[int, int]], 
             duration: float = 0.5) -> Dict[str, Any]:
        """
        Move the mouse to a target position.
        
        Args:
            target: Target position (special name, coordinates dict, or tuple)
            duration: Duration of the movement in seconds
            
        Returns:
            Result dictionary
        """
        logger.info(f"Moving mouse to: {target} over {duration} seconds")
        
        try:
            # Resolve the target to screen coordinates
            x, y = self._resolve_position(target)
            
            # Move the mouse
            pyautogui.moveTo(x, y, duration=duration)
            
            return {
                "status": "success",
                "position": {"x": x, "y": y}
            }
            
        except Exception as e:
            logger.error(f"Error moving mouse: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Error moving mouse: {str(e)}"}
    
    def click(self, target: Union[str, Dict[str, int], Tuple[int, int], None] = None, 
              button: str = 'left', clicks: int = 1, interval: float = 0.25,
              duration: float = 0.5) -> Dict[str, Any]:
        """
        Click the mouse at a target position.
        
        Args:
            target: Target position (special name, coordinates dict, tuple, or None for current position)
            button: Mouse button to click ('left', 'right', or 'middle')
            clicks: Number of clicks
            interval: Interval between clicks in seconds
            duration: Duration of mouse movement to target in seconds
            
        Returns:
            Result dictionary
        """
        logger.info(f"Clicking mouse at: {target}, button: {button}, clicks: {clicks}")
        
        try:
            # Resolve the target to screen coordinates
            x, y = self._resolve_position(target)
            
            # Validate button
            valid_buttons = ['left', 'right', 'middle']
            if button.lower() not in valid_buttons:
                return {"status": "error", "message": f"Invalid mouse button: {button}"}
            
            # Move the mouse and click
            pyautogui.moveTo(x, y, duration=duration)
            pyautogui.click(x=x, y=y, button=button.lower(), clicks=clicks, interval=interval)
            
            return {
                "status": "success",
                "position": {"x": x, "y": y},
                "button": button,
                "clicks": clicks
            }
            
        except Exception as e:
            logger.error(f"Error clicking mouse: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Error clicking mouse: {str(e)}"}
    
    def right_click(self, target: Union[str, Dict[str, int], Tuple[int, int], None] = None,
                  duration: float = 0.5) -> Dict[str, Any]:
        """
        Right click the mouse at a target position.
        
        Args:
            target: Target position (special name, coordinates dict, tuple, or None for current position)
            duration: Duration of mouse movement to target in seconds
            
        Returns:
            Result dictionary
        """
        logger.info(f"Right clicking mouse at: {target}")
        
        return self.click(target=target, button='right', clicks=1, duration=duration)
    
    def double_click(self, target: Union[str, Dict[str, int], Tuple[int, int], None] = None,
                    duration: float = 0.5) -> Dict[str, Any]:
        """
        Double click the mouse at a target position.
        
        Args:
            target: Target position (special name, coordinates dict, tuple, or None for current position)
            duration: Duration of mouse movement to target in seconds
            
        Returns:
            Result dictionary
        """
        logger.info(f"Double clicking mouse at: {target}")
        
        return self.click(target=target, button='left', clicks=2, duration=duration)
    
    def drag(self, start: Union[str, Dict[str, int], Tuple[int, int], None],
             end: Union[str, Dict[str, int], Tuple[int, int]],
             button: str = 'left', duration: float = 0.5) -> Dict[str, Any]:
        """
        Click and drag from start to end position.
        
        Args:
            start: Starting position (special name, coordinates dict, tuple, or None for current position)
            end: Ending position (special name, coordinates dict, or tuple)
            button: Mouse button to use for dragging ('left', 'right', or 'middle')
            duration: Duration of dragging operation in seconds
            
        Returns:
            Result dictionary
        """
        logger.info(f"Dragging from: {start} to: {end}, button: {button}")
        
        try:
            # Resolve start and end positions
            start_x, start_y = self._resolve_position(start)
            end_x, end_y = self._resolve_position(end)
            
            # Validate button
            valid_buttons = ['left', 'right', 'middle']
            if button.lower() not in valid_buttons:
                return {"status": "error", "message": f"Invalid mouse button: {button}"}
            
            # Move to start position
            pyautogui.moveTo(start_x, start_y, duration=duration/2)
            
            # Perform drag operation
            pyautogui.dragTo(end_x, end_y, duration=duration, button=button.lower())
            
            return {
                "status": "success",
                "start": {"x": start_x, "y": start_y},
                "end": {"x": end_x, "y": end_y},
                "button": button
            }
            
        except Exception as e:
            logger.error(f"Error dragging mouse: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Error dragging mouse: {str(e)}"}
    
    def scroll(self, amount: int, direction: str = 'down') -> Dict[str, Any]:
        """
        Scroll the mouse wheel.
        
        Args:
            amount: Amount to scroll (positive number)
            direction: Direction to scroll ('up' or 'down')
            
        Returns:
            Result dictionary
        """
        logger.info(f"Scrolling {direction} by {amount} clicks")
        
        # Normalize direction
        direction_lower = direction.lower()
        valid_directions = ['up', 'down']
        
        if direction_lower not in valid_directions:
            return {"status": "error", "message": f"Invalid scroll direction: {direction}"}
        
        try:
            # Determine scroll amount (positive for down, negative for up)
            scroll_amount = amount if direction_lower == 'down' else -amount
            
            # Perform scroll operation
            pyautogui.scroll(scroll_amount)
            
            return {
                "status": "success",
                "direction": direction_lower,
                "amount": amount
            }
            
        except Exception as e:
            logger.error(f"Error scrolling: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Error scrolling: {str(e)}"}
    
    def get_position(self) -> Dict[str, Any]:
        """
        Get the current mouse position.
        
        Returns:
            Result dictionary with current mouse position
        """
        logger.info("Getting current mouse position")
        
        try:
            x, y = pyautogui.position()
            
            return {
                "status": "success",
                "position": {"x": x, "y": y}
            }
            
        except Exception as e:
            logger.error(f"Error getting mouse position: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Error getting mouse position: {str(e)}"}

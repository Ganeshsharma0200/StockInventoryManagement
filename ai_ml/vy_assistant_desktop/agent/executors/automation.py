"""
Automation executor module.
Handles desktop automation using PyAutoGUI for mouse and keyboard control.
"""
import logging
import time
from typing import Dict, Any, Tuple, Optional, List, Union

import pyautogui
import keyboard
from PIL import Image, ImageGrab

# Configure PyAutoGUI settings
pyautogui.FAILSAFE = True  # Move mouse to upper-left corner to abort
pyautogui.PAUSE = 0.1  # Add a short pause between PyAutoGUI commands

# Set up logging
logger = logging.getLogger(__name__)

class AutomationExecutor:
    """Executor for desktop automation commands."""
    
    def __init__(self):
        """Initialize the automation executor."""
        logger.info("Initializing AutomationExecutor")
        # Get screen size
        self.screen_width, self.screen_height = pyautogui.size()
        logger.info(f"Screen size: {self.screen_width}x{self.screen_height}")
    
    def execute(self, command: str, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Execute an automation command.
        
        Args:
            command: The command to execute
            parameters: Parameters for the command
            
        Returns:
            Dictionary with execution results
        """
        logger.info(f"Executing automation command: {command}")
        
        try:
            if command == "click":
                return self._click(parameters)
            elif command == "double_click":
                return self._double_click(parameters)
            elif command == "right_click":
                return self._right_click(parameters)
            elif command == "move_mouse":
                return self._move_mouse(parameters)
            elif command == "drag_mouse":
                return self._drag_mouse(parameters)
            elif command == "type_text":
                return self._type_text(parameters)
            elif command == "press_key":
                return self._press_key(parameters)
            elif command == "scroll":
                return self._scroll(parameters)
            elif command == "take_screenshot":
                return self._take_screenshot(parameters)
            elif command == "find_image":
                return self._find_image(parameters)
            elif command == "wait_for_image":
                return self._wait_for_image(parameters)
            else:
                return {
                    "success": False,
                    "message": f"Unknown automation command: {command}"
                }
        
        except Exception as e:
            logger.error(f"Error executing automation command: {str(e)}", exc_info=True)
            return {
                "success": False,
                "message": f"Error executing automation command: {str(e)}"
            }
    
    def _click(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Perform a mouse click.
        
        Args:
            parameters: Dictionary with 'x' and 'y' coordinates, or 'element' to click
            
        Returns:
            Result dictionary
        """
        # Extract position to click
        x, y = self._get_position(parameters)
        
        if x is None or y is None:
            return {
                "success": False,
                "message": "Invalid click position"
            }
        
        # Perform the click
        pyautogui.click(x, y)
        
        return {
            "success": True,
            "message": f"Clicked at position ({x}, {y})",
            "position": {"x": x, "y": y}
        }
    
    def _double_click(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Perform a double click.
        
        Args:
            parameters: Dictionary with 'x' and 'y' coordinates, or 'element' to click
            
        Returns:
            Result dictionary
        """
        # Extract position to click
        x, y = self._get_position(parameters)
        
        if x is None or y is None:
            return {
                "success": False,
                "message": "Invalid double-click position"
            }
        
        # Perform the double click
        pyautogui.doubleClick(x, y)
        
        return {
            "success": True,
            "message": f"Double-clicked at position ({x}, {y})",
            "position": {"x": x, "y": y}
        }
    
    def _right_click(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Perform a right click.
        
        Args:
            parameters: Dictionary with 'x' and 'y' coordinates, or 'element' to click
            
        Returns:
            Result dictionary
        """
        # Extract position to click
        x, y = self._get_position(parameters)
        
        if x is None or y is None:
            return {
                "success": False,
                "message": "Invalid right-click position"
            }
        
        # Perform the right click
        pyautogui.rightClick(x, y)
        
        return {
            "success": True,
            "message": f"Right-clicked at position ({x}, {y})",
            "position": {"x": x, "y": y}
        }
    
    def _move_mouse(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Move the mouse to a position.
        
        Args:
            parameters: Dictionary with 'x' and 'y' coordinates, or 'element' to move to
            
        Returns:
            Result dictionary
        """
        # Extract position to move to
        x, y = self._get_position(parameters)
        
        if x is None or y is None:
            return {
                "success": False,
                "message": "Invalid mouse move position"
            }
        
        # Get duration parameter (how quickly to move)
        duration = parameters.get("duration", 0.25)
        
        # Move the mouse
        pyautogui.moveTo(x, y, duration=duration)
        
        return {
            "success": True,
            "message": f"Moved mouse to position ({x}, {y})",
            "position": {"x": x, "y": y}
        }
    
    def _drag_mouse(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Drag the mouse from current position to target position.
        
        Args:
            parameters: Dictionary with 'x' and 'y' target coordinates
            
        Returns:
            Result dictionary
        """
        # Extract target position
        x, y = self._get_position(parameters)
        
        if x is None or y is None:
            return {
                "success": False,
                "message": "Invalid drag target position"
            }
        
        # Get duration parameter (how quickly to drag)
        duration = parameters.get("duration", 0.5)
        
        # Get button parameter
        button = parameters.get("button", "left")
        
        # Drag the mouse
        pyautogui.dragTo(x, y, duration=duration, button=button)
        
        return {
            "success": True,
            "message": f"Dragged mouse to position ({x}, {y})",
            "position": {"x": x, "y": y}
        }
    
    def _type_text(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Type text at the current cursor position.
        
        Args:
            parameters: Dictionary with 'text' to type
            
        Returns:
            Result dictionary
        """
        # Extract text to type
        text = parameters.get("text", "")
        
        if not text:
            return {
                "success": False,
                "message": "No text specified for typing"
            }
        
        # Get interval parameter (time between keypresses for more human-like typing)
        interval = parameters.get("interval", 0.05)
        
        # Type the text
        pyautogui.write(text, interval=interval)
        
        return {
            "success": True,
            "message": f"Typed text: '{text}'",
            "text": text
        }
    
    def _press_key(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Press a key or key combination.
        
        Args:
            parameters: Dictionary with 'key' or 'keys' to press
            
        Returns:
            Result dictionary
        """
        # Extract key(s) to press
        key = parameters.get("key")
        keys = parameters.get("keys")
        
        if key is None and keys is None:
            return {
                "success": False,
                "message": "No key specified for pressing"
            }
        
        # Press a single key
        if key is not None:
            pyautogui.press(key)
            return {
                "success": True,
                "message": f"Pressed key: {key}",
                "key": key
            }
        
        # Press a key combination
        if isinstance(keys, list) and len(keys) > 0:
            pyautogui.hotkey(*keys)
            return {
                "success": True,
                "message": f"Pressed key combination: {'+'.join(keys)}",
                "keys": keys
            }
        
        return {
            "success": False,
            "message": "Invalid key parameters"
        }
    
    def _scroll(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Scroll the mouse wheel.
        
        Args:
            parameters: Dictionary with 'clicks' (positive for up, negative for down)
            
        Returns:
            Result dictionary
        """
        # Extract number of clicks to scroll
        clicks = parameters.get("clicks", 0)
        
        if clicks == 0:
            return {
                "success": False,
                "message": "No scroll amount specified"
            }
        
        # Scroll
        pyautogui.scroll(clicks)
        
        direction = "up" if clicks > 0 else "down"
        return {
            "success": True,
            "message": f"Scrolled {direction} by {abs(clicks)} clicks",
            "clicks": clicks
        }
    
    def _take_screenshot(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Take a screenshot.
        
        Args:
            parameters: Dictionary with optional 'region' for partial screenshot
            
        Returns:
            Result dictionary with screenshot information
        """
        # Extract region if specified
        region = parameters.get("region")
        
        # Take screenshot
        if region is not None:
            left, top, width, height = region
            screenshot = pyautogui.screenshot(region=(left, top, width, height))
        else:
            screenshot = pyautogui.screenshot()
        
        # Get file path if specified
        file_path = parameters.get("file_path")
        
        # Save screenshot if file path provided
        if file_path:
            screenshot.save(file_path)
            message = f"Screenshot saved to {file_path}"
        else:
            message = "Screenshot taken but not saved"
        
        return {
            "success": True,
            "message": message,
            "screenshot_info": {
                "width": screenshot.width,
                "height": screenshot.height,
                "file_path": file_path if file_path else None
            }
        }
    
    def _find_image(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Find an image on the screen.
        
        Args:
            parameters: Dictionary with 'image_path' to find
            
        Returns:
            Result dictionary with position if found
        """
        # Extract image path
        image_path = parameters.get("image_path")
        
        if not image_path:
            return {
                "success": False,
                "message": "No image path specified for finding"
            }
        
        # Get confidence parameter
        confidence = parameters.get("confidence", 0.9)
        
        # Find the image
        try:
            position = pyautogui.locateCenterOnScreen(image_path, confidence=confidence)
            
            if position is None:
                return {
                    "success": False,
                    "message": f"Image '{image_path}' not found on screen",
                    "image_path": image_path
                }
            
            x, y = position
            return {
                "success": True,
                "message": f"Found image '{image_path}' at position ({x}, {y})",
                "position": {"x": x, "y": y},
                "image_path": image_path
            }
        
        except Exception as e:
            return {
                "success": False,
                "message": f"Error finding image: {str(e)}",
                "image_path": image_path
            }
    
    def _wait_for_image(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Wait for an image to appear on the screen.
        
        Args:
            parameters: Dictionary with 'image_path' to wait for and optional 'timeout'
            
        Returns:
            Result dictionary with position if found
        """
        # Extract image path
        image_path = parameters.get("image_path")
        
        if not image_path:
            return {
                "success": False,
                "message": "No image path specified for waiting"
            }
        
        # Get timeout parameter
        timeout = parameters.get("timeout", 10)  # Default 10 seconds
        
        # Get confidence parameter
        confidence = parameters.get("confidence", 0.9)
        
        # Wait for the image
        start_time = time.time()
        
        while time.time() - start_time < timeout:
            try:
                position = pyautogui.locateCenterOnScreen(image_path, confidence=confidence)
                
                if position is not None:
                    x, y = position
                    return {
                        "success": True,
                        "message": f"Found image '{image_path}' at position ({x}, {y}) after {time.time() - start_time:.2f} seconds",
                        "position": {"x": x, "y": y},
                        "image_path": image_path
                    }
            
            except Exception:
                pass
            
            # Sleep to avoid high CPU usage
            time.sleep(0.5)
        
        return {
            "success": False,
            "message": f"Image '{image_path}' not found after {timeout} seconds",
            "image_path": image_path
        }
    
    def _get_position(self, parameters: Dict[str, Any]) -> Tuple[Optional[int], Optional[int]]:
        """
        Extract position from parameters.
        
        Args:
            parameters: Dictionary with position information
            
        Returns:
            Tuple of (x, y) coordinates or (None, None) if invalid
        """
        # Check if direct x, y coordinates are provided
        x = parameters.get("x")
        y = parameters.get("y")
        
        if x is not None and y is not None:
            return int(x), int(y)
        
        # Check if relative position is provided
        relative = parameters.get("relative")
        if relative is not None:
            current_x, current_y = pyautogui.position()
            rel_x = relative.get("x", 0)
            rel_y = relative.get("y", 0)
            return current_x + rel_x, current_y + rel_y
        
        # Check if element is provided
        element = parameters.get("element")
        if element is not None:
            # TODO: Implement element recognition/lookup
            # This would involve using OpenCV or other image recognition
            # to find GUI elements by description or appearance
            logger.warning("Element-based positioning not yet implemented")
        
        # Check if image path is provided
        image_path = parameters.get("image_path")
        if image_path is not None:
            confidence = parameters.get("confidence", 0.9)
            try:
                position = pyautogui.locateCenterOnScreen(image_path, confidence=confidence)
                if position is not None:
                    return position
            except Exception as e:
                logger.error(f"Error finding image: {str(e)}")
        
        return None, None
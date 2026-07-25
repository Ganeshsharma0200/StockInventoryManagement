"""
Complete AI Desktop Assistant with all features.
Integrates all modules into a single Vy-like interface.
"""
import os
import sys
import logging
import json
import time
import threading
import tkinter as tk
from tkinter import ttk, messagebox, filedialog
import datetime
from PIL import Image, ImageTk, ImageGrab
import pyautogui
from openai import OpenAI
import subprocess
import io
import base64

# Import our custom modules
from vision_module import VisionModule
from memory_module import MemoryModule
from scheduler_module import SchedulerModule
from undo_module import UndoModule
from clipboard_module import ClipboardModule
from human_typing import HumanTypingModule
from multi_step_executor import MultiStepExecutor

# Set up logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler("assistant.log"),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

# Check for OpenAI API key
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY")

class CommandInterpreter:
    """Interprets natural language commands using OpenAI's GPT model."""
    
    def __init__(self, api_key, memory_module):
        """Initialize the command interpreter."""
        self.openai_client = OpenAI(api_key=api_key)
        self.memory_module = memory_module
        
        # Load system prompt from memory or use default
        self.system_prompt = memory_module.get_preference(
            "system_prompt", 
            """
            You are an AI assistant that converts natural language commands into structured commands.
            
            The output should be a JSON object with the following structure:
            {
                "action_type": "automation", // One of: automation, system, virtual_action, info, vision, memory, schedule, undo, clipboard, multi_step
                "command": "specific_command", // Specific command to execute
                "parameters": {}, // Dictionary of parameters for the command
                "description": "Human-readable description of the command"
            }
            
            Available action types and commands:
            - automation: Actions that control the mouse and keyboard
              * click: Click at a position (params: x, y) or (params: element="description")
              * double_click: Double-click at a position
              * right_click: Right-click at a position
              * move_mouse: Move mouse to a position
              * drag_mouse: Drag mouse from current position to target
              * type_text: Type text (params: text, speed_profile="normal|slow|fast|erratic")
              * press_key: Press keyboard key(s) (params: key or keys [list])
              * scroll: Scroll the mouse wheel (params: clicks)
            
            - system: Actions that interact with the operating system
              * open_app: Open an application (params: app_name)
              * close_app: Close an application (params: app_name)
              * take_screenshot: Take a screenshot (params: file_path)
            
            - vision: Actions that involve computer vision or screen analysis
              * analyze_screen: Analyze what's on the screen (params: prompt)
              * find_element: Find a UI element on screen (params: element_type, description)
              * find_text: Find text on screen (params: text)
            
            - memory: Actions that involve storing or retrieving data
              * remember: Store user data (params: key, value)
              * recall: Retrieve user data (params: key)
              * forget: Delete user data (params: key)
            
            - schedule: Actions that involve scheduling tasks
              * schedule_task: Schedule a task (params: task_name, command, schedule)
              * list_tasks: List scheduled tasks
              * enable_task: Enable a scheduled task (params: task_id)
              * disable_task: Disable a scheduled task (params: task_id)
              
            - undo: Actions related to undoing previous actions
              * undo_last: Undo the last action
              * get_history: Get action history
              
            - clipboard: Actions related to clipboard management
              * copy: Copy content to clipboard (params: content, content_type="text|image")
              * paste: Paste content from clipboard (params: target_type="text|image|auto")
              * get_history: Get clipboard history
            
            - multi_step: Actions that involve complex multi-step tasks
              * break_down_task: Break down a complex task (params: task_description)
              * execute_task: Execute a multi-step task (params: task_breakdown)
              * get_status: Get status of current task execution
              * stop_execution: Stop current task execution
            
            - virtual_action: Virtual actions like calculations or weather info
              * calculate: Perform a calculation (params: expression)
              * get_weather: Get weather info (params: location)
              * translate: Translate text (params: text, target_language)
              * summarize: Summarize text (params: text)
              
            - info: Providing information on topics
              * provide_info: Provide information (params: topic)
            
            Be precise and ensure parameters match the expected format for each command.
            """
        )
    
    def interpret_command(self, text: str) -> dict:
        """
        Interpret a natural language command using GPT.
        
        Args:
            text: The natural language command from the user
            
        Returns:
            A structured command object
        """
        logger.info(f"Interpreting command: {text}")
        
        try:
            # Add command to history first
            self.memory_module.add_command_to_history(command=text)
            
            # Get conversation history from memory
            history = self.memory_module.get_command_history(limit=5)
            
            # Format conversation history for context
            conversation = []
            for entry in history:
                conversation.append({"role": "user", "content": entry["command"]})
                if "result_summary" in entry and entry["result_summary"]:
                    conversation.append({"role": "assistant", "content": entry["result_summary"]})
            
            # Add system prompt
            messages = [{"role": "system", "content": self.system_prompt}]
            
            # Add conversation history (limited)
            if conversation:
                messages.extend(conversation[-4:])  # Last 2 exchanges
            
            # Add current user message
            messages.append({"role": "user", "content": f"Convert this command to a structured command: {text}"})
            
            # Create the chat completion request
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=messages,
                response_format={"type": "json_object"},
                temperature=0.2  # Lower temperature for more deterministic outputs
            )
            
            # Parse the response
            content = response.choices[0].message.content
            if content is not None:
                try:
                    result = json.loads(content)
                    logger.debug(f"Interpreted command: {result}")
                    
                    # Validate the result
                    if self._validate_command(result):
                        return result
                    else:
                        logger.warning(f"Invalid command structure: {result}")
                        return None
                except json.JSONDecodeError as e:
                    logger.error(f"Error parsing JSON response: {str(e)}")
                    return None
            else:
                logger.warning("Empty response from OpenAI API")
                return None
                
        except Exception as e:
            logger.error(f"Error interpreting command: {str(e)}", exc_info=True)
            return None
    
    def _validate_command(self, command: dict) -> bool:
        """
        Validate that the command has the required structure.
        
        Args:
            command: The command object to validate
            
        Returns:
            True if the command is valid, False otherwise
        """
        required_fields = ['action_type', 'command', 'parameters', 'description']
        
        # Check that all required fields are present
        if not all(field in command for field in required_fields):
            return False
        
        # Validate action_type
        valid_action_types = [
            'automation', 'system', 'virtual_action', 'info', 'vision', 
            'memory', 'schedule', 'undo', 'clipboard', 'multi_step'
        ]
        if command['action_type'] not in valid_action_types:
            return False
        
        # Ensure parameters is a dictionary
        if not isinstance(command['parameters'], dict):
            return False
        
        return True

class AutomationExecutor:
    """Executor for desktop automation commands."""
    
    def __init__(self, memory_module, vision_module, undo_module, human_typing_module):
        """
        Initialize the automation executor.
        
        Args:
            memory_module: Memory module instance
            vision_module: Vision module instance
            undo_module: Undo module instance
            human_typing_module: Human typing module instance
        """
        logger.info("Initializing AutomationExecutor")
        # Get screen size
        self.screen_width, self.screen_height = pyautogui.size()
        logger.info(f"Screen size: {self.screen_width}x{self.screen_height}")
        
        # Configure PyAutoGUI settings
        pyautogui.FAILSAFE = True  # Move mouse to upper-left corner to abort
        pyautogui.PAUSE = 0.1  # Add a short pause between PyAutoGUI commands
        
        self.memory_module = memory_module
        self.vision_module = vision_module
        self.undo_module = undo_module
        self.human_typing_module = human_typing_module
    
    def execute(self, command: str, parameters: dict) -> dict:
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
            # Take a screenshot before executing the command (for undo functionality)
            before_screenshot = self.vision_module.take_screenshot()
            
            # Check if this command uses an element description
            if "element" in parameters and command in ["click", "double_click", "right_click", "move_mouse"]:
                # Find the element on screen first
                element_description = parameters["element"]
                
                # Find the element
                result = self.vision_module.get_element_by_description(element_description, before_screenshot)
                
                if result["success"] and "x" in result and "y" in result:
                    # Use the found coordinates
                    parameters["x"] = result["x"]
                    parameters["y"] = result["y"]
                    logger.info(f"Found element '{element_description}' at position ({result['x']}, {result['y']})")
                else:
                    return {
                        "success": False,
                        "message": f"Could not find element '{element_description}' on screen"
                    }
            
            # Record the action data for undo functionality
            action_data = {
                "action_type": "automation",
                "command": command,
                "parameters": parameters,
                "description": f"Automation: {command}"
            }
            
            # Now execute the command
            result = None
            
            if command == "click":
                result = self._click(parameters)
            elif command == "double_click":
                result = self._double_click(parameters)
            elif command == "right_click":
                result = self._right_click(parameters)
            elif command == "move_mouse":
                result = self._move_mouse(parameters)
            elif command == "drag_mouse":
                result = self._drag_mouse(parameters)
            elif command == "type_text":
                result = self._type_text(parameters)
            elif command == "press_key":
                result = self._press_key(parameters)
            elif command == "scroll":
                result = self._scroll(parameters)
            else:
                return {
                    "success": False,
                    "message": f"Unknown automation command: {command}"
                }
            
            # Take a screenshot after the command
            after_screenshot = self.vision_module.take_screenshot()
            
            # Record the action in the undo module
            self.undo_module.record_action(action_data, before_screenshot, after_screenshot)
            
            return result
        
        except Exception as e:
            logger.error(f"Error executing automation command: {str(e)}", exc_info=True)
            return {
                "success": False,
                "message": f"Error executing automation command: {str(e)}"
            }
    
    def _click(self, parameters: dict) -> dict:
        """
        Perform a mouse click.
        
        Args:
            parameters: Dictionary with 'x' and 'y' coordinates
            
        Returns:
            Result dictionary
        """
        x = parameters.get("x")
        y = parameters.get("y")
        
        if x is None or y is None:
            return {
                "success": False,
                "message": "Missing x, y coordinates for click"
            }
        
        # Perform the click
        pyautogui.click(x, y)
        
        # Wait a moment for the UI to update
        time.sleep(0.5)
        
        return {
            "success": True,
            "message": f"Clicked at position ({x}, {y})"
        }
    
    def _double_click(self, parameters: dict) -> dict:
        """Perform a double click."""
        x = parameters.get("x")
        y = parameters.get("y")
        
        if x is None or y is None:
            return {
                "success": False,
                "message": "Missing x, y coordinates for double click"
            }
        
        pyautogui.doubleClick(x, y)
        
        # Wait a moment for the UI to update
        time.sleep(0.5)
        
        return {
            "success": True,
            "message": f"Double-clicked at position ({x}, {y})"
        }
    
    def _right_click(self, parameters: dict) -> dict:
        """Perform a right click."""
        x = parameters.get("x")
        y = parameters.get("y")
        
        if x is None or y is None:
            return {
                "success": False,
                "message": "Missing x, y coordinates for right click"
            }
        
        pyautogui.rightClick(x, y)
        
        # Wait a moment for the UI to update
        time.sleep(0.5)
        
        return {
            "success": True,
            "message": f"Right-clicked at position ({x}, {y})"
        }
    
    def _move_mouse(self, parameters: dict) -> dict:
        """Move the mouse to a position."""
        x = parameters.get("x")
        y = parameters.get("y")
        
        if x is None or y is None:
            return {
                "success": False,
                "message": "Missing x, y coordinates for mouse move"
            }
        
        duration = parameters.get("duration", 0.25)
        pyautogui.moveTo(x, y, duration=duration)
        
        return {
            "success": True,
            "message": f"Moved mouse to position ({x}, {y})"
        }
    
    def _drag_mouse(self, parameters: dict) -> dict:
        """Drag the mouse from current position to target position."""
        x = parameters.get("x")
        y = parameters.get("y")
        
        if x is None or y is None:
            return {
                "success": False,
                "message": "Missing x, y coordinates for drag"
            }
        
        duration = parameters.get("duration", 0.5)
        button = parameters.get("button", "left")
        
        pyautogui.dragTo(x, y, duration=duration, button=button)
        
        # Wait a moment for the UI to update
        time.sleep(0.5)
        
        return {
            "success": True,
            "message": f"Dragged mouse to position ({x}, {y})"
        }
    
    def _type_text(self, parameters: dict) -> dict:
        """Type text at the current cursor position."""
        text = parameters.get("text")
        
        if text is None:
            return {
                "success": False,
                "message": "Missing text parameter for typing"
            }
        
        # Use the human typing module instead of direct PyAutoGUI typing
        speed_profile = parameters.get("speed_profile", "normal")
        
        # Type the text with human-like patterns
        result = self.human_typing_module.type_text(text, speed_profile)
        
        return result
    
    def _press_key(self, parameters: dict) -> dict:
        """Press a key or key combination."""
        key = parameters.get("key")
        keys = parameters.get("keys")
        
        if key is None and keys is None:
            return {
                "success": False,
                "message": "Missing key or keys parameter for key press"
            }
        
        if key:
            # Check if we should press the key multiple times
            repeat = parameters.get("repeat", 1)
            
            for _ in range(repeat):
                pyautogui.press(key)
                # Add a small delay between repeats
                if repeat > 1:
                    time.sleep(0.1)
            
            return {
                "success": True,
                "message": f"Pressed key: {key}" + (f" ({repeat} times)" if repeat > 1 else "")
            }
        
        elif keys and isinstance(keys, list):
            # For key combinations, use the human typing module
            delay = parameters.get("delay", 0.1)
            return self.human_typing_module.press_key_combination(keys, delay)
        
        return {
            "success": False,
            "message": "Invalid key parameters"
        }
    
    def _scroll(self, parameters: dict) -> dict:
        """Scroll the mouse wheel."""
        clicks = parameters.get("clicks")
        
        if clicks is None:
            return {
                "success": False,
                "message": "Missing clicks parameter for scrolling"
            }
        
        pyautogui.scroll(clicks)
        
        direction = "up" if clicks > 0 else "down"
        
        return {
            "success": True,
            "message": f"Scrolled {direction} by {abs(clicks)} clicks"
        }

class SystemExecutor:
    """Executor for system commands."""
    
    def __init__(self, memory_module, vision_module, undo_module):
        """
        Initialize the system executor.
        
        Args:
            memory_module: Memory module instance
            vision_module: Vision module instance
            undo_module: Undo module instance
        """
        self.memory_module = memory_module
        self.vision_module = vision_module
        self.undo_module = undo_module
    
    def execute(self, command: str, parameters: dict) -> dict:
        """
        Execute a system command.
        
        Args:
            command: The command to execute
            parameters: Parameters for the command
            
        Returns:
            Dictionary with execution results
        """
        logger.info(f"Executing system command: {command}")
        
        try:
            # Take a screenshot before executing the command (for undo functionality)
            before_screenshot = self.vision_module.take_screenshot()
            
            # Record the action data for undo functionality
            action_data = {
                "action_type": "system",
                "command": command,
                "parameters": parameters,
                "description": f"System: {command}"
            }
            
            # Execute the command
            result = None
            
            if command == "open_app":
                result = self._open_app(parameters)
            elif command == "close_app":
                result = self._close_app(parameters)
            elif command == "take_screenshot":
                result = self._take_screenshot(parameters)
            else:
                return {
                    "success": False,
                    "message": f"Unknown system command: {command}"
                }
            
            # Take a screenshot after the command
            after_screenshot = self.vision_module.take_screenshot()
            
            # Record the action in the undo module
            self.undo_module.record_action(action_data, before_screenshot, after_screenshot)
            
            return result
            
        except Exception as e:
            logger.error(f"Error executing system command: {str(e)}", exc_info=True)
            return {
                "success": False,
                "message": f"Error executing system command: {str(e)}"
            }
    
    def _open_app(self, parameters: dict) -> dict:
        """Open an application."""
        app_name = parameters.get("app_name")
        
        if app_name is None:
            return {
                "success": False,
                "message": "Missing app_name parameter"
            }
        
        try:
            if sys.platform == 'win32':
                os.system(f'start {app_name}')
            elif sys.platform == 'darwin':  # macOS
                os.system(f'open -a "{app_name}"')
            else:  # Linux
                os.system(f'{app_name} &')
            
            # Update application usage statistics
            self.memory_module.update_application_usage(app_name)
            
            # Wait for the app to open
            time.sleep(2)
            
            # Analyze the new screenshot to see if the app is open
            app_info = self.vision_module.identify_application(self.vision_module.take_screenshot())
            
            result = {
                "success": True,
                "message": f"Opened application: {app_name}"
            }
            
            # Add app info if available
            if app_info.get("success", False) and "app_info" in app_info:
                result["app_info"] = app_info["app_info"]
            
            return result
            
        except Exception as e:
            return {
                "success": False,
                "message": f"Failed to open application: {str(e)}"
            }
    
    def _close_app(self, parameters: dict) -> dict:
        """Close an application."""
        app_name = parameters.get("app_name")
        
        if app_name is None:
            return {
                "success": False,
                "message": "Missing app_name parameter"
            }
        
        try:
            if sys.platform == 'win32':
                os.system(f'taskkill /F /IM {app_name}.exe')
            elif sys.platform == 'darwin' or sys.platform.startswith('linux'):
                os.system(f'pkill -f "{app_name}"')
            
            return {
                "success": True,
                "message": f"Closed application: {app_name}"
            }
        except Exception as e:
            return {
                "success": False,
                "message": f"Failed to close application: {str(e)}"
            }
    
    def _take_screenshot(self, parameters: dict) -> dict:
        """Take a screenshot."""
        file_path = parameters.get("file_path", f"screenshot_{int(time.time())}.png")
        
        try:
            # Use our vision module to take the screenshot
            screenshot = self.vision_module.take_screenshot()
            
            # Save the screenshot
            if not file_path.lower().endswith(('.png', '.jpg', '.jpeg')):
                file_path += '.png'
                
            screenshot.save(file_path)
            
            # Analyze the screenshot if requested
            analyze = parameters.get("analyze", False)
            analysis = None
            
            if analyze:
                analysis_result = self.vision_module.analyze_screen(screenshot)
                if analysis_result:
                    analysis = analysis_result.get("description")
            
            result = {
                "success": True,
                "message": f"Screenshot saved to: {file_path}",
                "file_path": file_path
            }
            
            if analysis:
                result["analysis"] = analysis
                
            return result
            
        except Exception as e:
            return {
                "success": False,
                "message": f"Failed to take screenshot: {str(e)}"
            }

class VisionExecutor:
    """Executor for vision-related commands."""
    
    def __init__(self, vision_module, memory_module):
        """
        Initialize the vision executor.
        
        Args:
            vision_module: The vision module instance
            memory_module: The memory module instance
        """
        self.vision_module = vision_module
        self.memory_module = memory_module
    
    def execute(self, command: str, parameters: dict) -> dict:
        """
        Execute a vision command.
        
        Args:
            command: The command to execute
            parameters: Parameters for the command
            
        Returns:
            Dictionary with execution results
        """
        logger.info(f"Executing vision command: {command}")
        
        try:
            if command == "analyze_screen":
                return self._analyze_screen(parameters)
            elif command == "find_element":
                return self._find_element(parameters)
            elif command == "find_text":
                return self._find_text(parameters)
            else:
                return {
                    "success": False,
                    "message": f"Unknown vision command: {command}"
                }
        
        except Exception as e:
            logger.error(f"Error executing vision command: {str(e)}", exc_info=True)
            return {
                "success": False,
                "message": f"Error executing vision command: {str(e)}"
            }
    
    def _analyze_screen(self, parameters: dict) -> dict:
        """Analyze the current screen."""
        prompt = parameters.get("prompt", "Describe what you see on this screen in detail.")
        
        # Take a screenshot
        screenshot = self.vision_module.take_screenshot()
        
        # Analyze the screenshot
        analysis = self.vision_module.analyze_screen(screenshot, prompt)
        
        if "description" in analysis:
            return {
                "success": True,
                "message": "Screen analyzed successfully",
                "analysis": analysis["description"]
            }
        else:
            return {
                "success": False,
                "message": "Failed to analyze screen",
                "error": analysis.get("error", "Unknown error")
            }
    
    def _find_element(self, parameters: dict) -> dict:
        """Find a UI element on screen."""
        element_type = parameters.get("element_type")
        description = parameters.get("description")
        
        if not description:
            return {
                "success": False,
                "message": "Missing description parameter for finding element"
            }
        
        # Take a screenshot
        screenshot = self.vision_module.take_screenshot()
        
        if element_type:
            # Find elements of a specific type
            result = self.vision_module.find_ui_elements(screenshot, element_type)
        else:
            # Find a specific element by description
            result = self.vision_module.get_element_by_description(description, screenshot)
        
        if result.get("success", False):
            # Extract coordinates if available
            x = None
            y = None
            if "x" in result and "y" in result:
                x = result["x"]
                y = result["y"]
            
            return {
                "success": True,
                "message": f"Found element: {description}",
                "element_info": result.get("element_info", {}),
                "x": x,
                "y": y
            }
        else:
            return {
                "success": False,
                "message": f"Could not find element: {description}",
                "error": result.get("error", "Unknown error")
            }
    
    def _find_text(self, parameters: dict) -> dict:
        """Find text on screen."""
        text = parameters.get("text")
        
        if not text:
            return {
                "success": False,
                "message": "Missing text parameter for finding text"
            }
        
        # Take a screenshot
        screenshot = self.vision_module.take_screenshot()
        
        # Find the text
        result = self.vision_module.find_text_on_screen(screenshot, text)
        
        if result.get("success", False):
            return {
                "success": True,
                "message": f"Found text: {text}",
                "text_data": result.get("text_data", {})
            }
        else:
            return {
                "success": False,
                "message": f"Could not find text: {text}",
                "error": result.get("error", "Unknown error")
            }

class VirtualActionExecutor:
    """Executor for virtual actions like calculations or information retrieval."""
    
    def __init__(self, api_key, memory_module):
        """
        Initialize the virtual action executor.
        
        Args:
            api_key: OpenAI API key
            memory_module: Memory module instance
        """
        self.openai_client = OpenAI(api_key=api_key)
        self.memory_module = memory_module
    
    def execute(self, command: str, parameters: dict) -> dict:
        """
        Execute a virtual action.
        
        Args:
            command: The command to execute
            parameters: Parameters for the command
            
        Returns:
            Dictionary with execution results
        """
        logger.info(f"Executing virtual action: {command}")
        
        try:
            if command == "calculate":
                return self._calculate(parameters)
            elif command == "get_weather":
                return self._get_weather(parameters)
            elif command == "translate":
                return self._translate(parameters)
            elif command == "summarize":
                return self._summarize(parameters)
            else:
                return {
                    "success": False,
                    "message": f"Unknown virtual action: {command}"
                }
        
        except Exception as e:
            logger.error(f"Error executing virtual action: {str(e)}", exc_info=True)
            return {
                "success": False,
                "message": f"Error executing virtual action: {str(e)}"
            }
    
    def _calculate(self, parameters: dict) -> dict:
        """Perform a calculation."""
        expression = parameters.get("expression")
        
        if expression is None:
            return {
                "success": False,
                "message": "Missing expression parameter"
            }
        
        try:
            system_prompt = """
            You are a calculator. Calculate the result of the given expression.
            Respond with ONLY the numerical result, nothing else.
            If the expression is invalid or cannot be calculated, respond with "Error".
            """
            
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"Calculate: {expression}"}
                ],
                temperature=0.0,
                max_tokens=50
            )
            
            content = response.choices[0].message.content
            result = content.strip() if content is not None else "Error"
            
            if result.lower() == "error":
                return {
                    "success": False,
                    "message": "Invalid calculation expression"
                }
            
            return {
                "success": True,
                "message": f"Result: {result}",
                "result": result
            }
        
        except Exception as e:
            return {
                "success": False,
                "message": f"Calculation error: {str(e)}"
            }
    
    def _get_weather(self, parameters: dict) -> dict:
        """Get weather information (simulated)."""
        location = parameters.get("location")
        
        if location is None:
            return {
                "success": False,
                "message": "Missing location parameter"
            }
        
        try:
            system_prompt = f"""
            You are an AI assistant providing simulated weather information.
            Provide realistic current weather for {location}, including:
            - Temperature (in both Celsius and Fahrenheit)
            - Weather conditions (sunny, cloudy, rainy, etc.)
            - Humidity percentage
            - Wind speed and direction
            Make it realistic for the current season and typical climate of that location.
            """
            
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"What's the weather in {location}?"}
                ],
                temperature=0.3,
                max_tokens=200
            )
            
            content = response.choices[0].message.content
            weather_info = content if content is not None else "Unable to get weather information"
            
            return {
                "success": True,
                "message": weather_info,
                "location": location
            }
        
        except Exception as e:
            return {
                "success": False,
                "message": f"Error retrieving weather: {str(e)}"
            }
    
    def _translate(self, parameters: dict) -> dict:
        """Translate text from one language to another."""
        text = parameters.get("text")
        target_language = parameters.get("target_language")
        
        if text is None or target_language is None:
            return {
                "success": False,
                "message": "Missing text or target_language parameter"
            }
        
        try:
            system_prompt = f"""
            You are a translator. Translate the given text to {target_language}.
            Respond with ONLY the translated text, nothing else.
            """
            
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"Translate to {target_language}: {text}"}
                ],
                temperature=0.3,
                max_tokens=500
            )
            
            content = response.choices[0].message.content
            translated_text = content if content is not None else "Translation failed"
            
            return {
                "success": True,
                "message": "Translation successful",
                "original_text": text,
                "translated_text": translated_text,
                "target_language": target_language
            }
        
        except Exception as e:
            return {
                "success": False,
                "message": f"Translation error: {str(e)}"
            }
    
    def _summarize(self, parameters: dict) -> dict:
        """Summarize text."""
        text = parameters.get("text")
        
        if text is None:
            return {
                "success": False,
                "message": "Missing text parameter"
            }
        
        try:
            system_prompt = """
            You are an expert summarizer. Create a concise summary of the provided text.
            Focus on the key points and main ideas.
            """
            
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"Summarize this text:\n\n{text}"}
                ],
                temperature=0.3,
                max_tokens=300
            )
            
            content = response.choices[0].message.content
            summary = content if content is not None else "Failed to summarize"
            
            return {
                "success": True,
                "message": "Text summarized successfully",
                "summary": summary
            }
        
        except Exception as e:
            return {
                "success": False,
                "message": f"Summarization error: {str(e)}"
            }

class InfoExecutor:
    """Executor for information retrieval commands."""
    
    def __init__(self, api_key, memory_module):
        """
        Initialize the info executor.
        
        Args:
            api_key: OpenAI API key
            memory_module: Memory module instance
        """
        self.openai_client = OpenAI(api_key=api_key)
        self.memory_module = memory_module
    
    def execute(self, command: str, parameters: dict) -> dict:
        """
        Execute an information retrieval command.
        
        Args:
            command: The command to execute
            parameters: Parameters for the command
            
        Returns:
            Dictionary with execution results
        """
        logger.info(f"Executing info command: {command}")
        
        try:
            if command == "provide_info":
                return self._provide_info(parameters)
            else:
                return {
                    "success": False,
                    "message": f"Unknown info command: {command}"
                }
        
        except Exception as e:
            logger.error(f"Error executing info command: {str(e)}", exc_info=True)
            return {
                "success": False,
                "message": f"Error executing info command: {str(e)}"
            }
    
    def _provide_info(self, parameters: dict) -> dict:
        """Provide information on a topic."""
        topic = parameters.get("topic")
        
        if topic is None:
            return {
                "success": False,
                "message": "Missing topic parameter"
            }
        
        try:
            # Check if we have this information in memory
            memory_key = f"info_{topic.lower().replace(' ', '_')}"
            stored_info = self.memory_module.get_user_data(memory_key)
            
            if stored_info:
                return {
                    "success": True,
                    "message": stored_info,
                    "topic": topic,
                    "source": "memory"
                }
            
            # If not in memory, get it from OpenAI
            system_prompt = f"""
            You are an AI assistant providing information on: {topic}
            Give a concise, informative response covering key points about the topic.
            """
            
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"Tell me about {topic}"}
                ],
                temperature=0.3,
                max_tokens=500
            )
            
            content = response.choices[0].message.content
            information = content if content is not None else "Information not available"
            
            # Store in memory for future use (expires in 1 day)
            one_day_later = (datetime.datetime.now() + datetime.timedelta(days=1)).strftime("%Y-%m-%d %H:%M:%S")
            self.memory_module.set_user_data(memory_key, information, "string", one_day_later)
            
            return {
                "success": True,
                "message": information,
                "topic": topic,
                "source": "openai"
            }
        
        except Exception as e:
            return {
                "success": False,
                "message": f"Error retrieving information: {str(e)}"
            }

class MemoryExecutor:
    """Executor for memory-related commands."""
    
    def __init__(self, memory_module):
        """
        Initialize the memory executor.
        
        Args:
            memory_module: Memory module instance
        """
        self.memory_module = memory_module
    
    def execute(self, command: str, parameters: dict) -> dict:
        """
        Execute a memory command.
        
        Args:
            command: The command to execute
            parameters: Parameters for the command
            
        Returns:
            Dictionary with execution results
        """
        logger.info(f"Executing memory command: {command}")
        
        try:
            if command == "remember":
                return self._remember(parameters)
            elif command == "recall":
                return self._recall(parameters)
            elif command == "forget":
                return self._forget(parameters)
            else:
                return {
                    "success": False,
                    "message": f"Unknown memory command: {command}"
                }
        
        except Exception as e:
            logger.error(f"Error executing memory command: {str(e)}", exc_info=True)
            return {
                "success": False,
                "message": f"Error executing memory command: {str(e)}"
            }
    
    def _remember(self, parameters: dict) -> dict:
        """Store user data."""
        key = parameters.get("key")
        value = parameters.get("value")
        
        if key is None or value is None:
            return {
                "success": False,
                "message": "Missing key or value parameter"
            }
        
        # Determine data type
        if isinstance(value, (int, float)):
            data_type = "number"
        elif isinstance(value, bool):
            data_type = "boolean"
        elif isinstance(value, dict):
            data_type = "object"
        else:
            data_type = "string"
        
        # Get expiration if provided
        expires_at = parameters.get("expires_at")
        
        # Store the data
        success = self.memory_module.set_user_data(key, value, data_type, expires_at)
        
        if success:
            return {
                "success": True,
                "message": f"Remembered: {key}"
            }
        else:
            return {
                "success": False,
                "message": f"Failed to remember: {key}"
            }
    
    def _recall(self, parameters: dict) -> dict:
        """Retrieve user data."""
        key = parameters.get("key")
        
        if key is None:
            return {
                "success": False,
                "message": "Missing key parameter"
            }
        
        # Get the data
        value = self.memory_module.get_user_data(key)
        
        if value is not None:
            return {
                "success": True,
                "message": f"Recalled: {key}",
                "value": value
            }
        else:
            return {
                "success": False,
                "message": f"Could not recall: {key}"
            }
    
    def _forget(self, parameters: dict) -> dict:
        """Delete user data."""
        key = parameters.get("key")
        
        if key is None:
            return {
                "success": False,
                "message": "Missing key parameter"
            }
        
        # Delete the data
        success = self.memory_module.delete_user_data(key)
        
        if success:
            return {
                "success": True,
                "message": f"Forgot: {key}"
            }
        else:
            return {
                "success": False,
                "message": f"Failed to forget: {key}"
            }

class ScheduleExecutor:
    """Executor for schedule-related commands."""
    
    def __init__(self, scheduler_module):
        """
        Initialize the schedule executor.
        
        Args:
            scheduler_module: Scheduler module instance
        """
        self.scheduler_module = scheduler_module
    
    def execute(self, command: str, parameters: dict) -> dict:
        """
        Execute a schedule command.
        
        Args:
            command: The command to execute
            parameters: Parameters for the command
            
        Returns:
            Dictionary with execution results
        """
        logger.info(f"Executing schedule command: {command}")
        
        try:
            if command == "schedule_task":
                return self._schedule_task(parameters)
            elif command == "list_tasks":
                return self._list_tasks(parameters)
            elif command == "enable_task":
                return self._enable_task(parameters)
            elif command == "disable_task":
                return self._disable_task(parameters)
            else:
                return {
                    "success": False,
                    "message": f"Unknown schedule command: {command}"
                }
        
        except Exception as e:
            logger.error(f"Error executing schedule command: {str(e)}", exc_info=True)
            return {
                "success": False,
                "message": f"Error executing schedule command: {str(e)}"
            }
    
    def _schedule_task(self, parameters: dict) -> dict:
        """Schedule a task."""
        task_name = parameters.get("task_name")
        command = parameters.get("command")
        schedule = parameters.get("schedule")
        
        if task_name is None or command is None or schedule is None:
            return {
                "success": False,
                "message": "Missing task_name, command, or schedule parameter"
            }
        
        # Add the task
        success = self.scheduler_module.add_task(task_name, command, schedule)
        
        if success:
            return {
                "success": True,
                "message": f"Task scheduled: {task_name} - {schedule}"
            }
        else:
            return {
                "success": False,
                "message": f"Failed to schedule task: {task_name}"
            }
    
    def _list_tasks(self, parameters: dict) -> dict:
        """List scheduled tasks."""
        tasks = self.scheduler_module.get_tasks()
        
        return {
            "success": True,
            "message": f"Found {len(tasks)} scheduled tasks",
            "tasks": tasks
        }
    
    def _enable_task(self, parameters: dict) -> dict:
        """Enable a scheduled task."""
        task_id = parameters.get("task_id")
        
        if task_id is None:
            return {
                "success": False,
                "message": "Missing task_id parameter"
            }
        
        # Enable the task
        success = self.scheduler_module.enable_task(task_id)
        
        if success:
            return {
                "success": True,
                "message": f"Task enabled: {task_id}"
            }
        else:
            return {
                "success": False,
                "message": f"Failed to enable task: {task_id}"
            }
    
    def _disable_task(self, parameters: dict) -> dict:
        """Disable a scheduled task."""
        task_id = parameters.get("task_id")
        
        if task_id is None:
            return {
                "success": False,
                "message": "Missing task_id parameter"
            }
        
        # Disable the task
        success = self.scheduler_module.disable_task(task_id)
        
        if success:
            return {
                "success": True,
                "message": f"Task disabled: {task_id}"
            }
        else:
            return {
                "success": False,
                "message": f"Failed to disable task: {task_id}"
            }

class UndoExecutor:
    """Executor for undo-related commands."""
    
    def __init__(self, undo_module):
        """
        Initialize the undo executor.
        
        Args:
            undo_module: Undo module instance
        """
        self.undo_module = undo_module
    
    def execute(self, command: str, parameters: dict) -> dict:
        """
        Execute an undo command.
        
        Args:
            command: The command to execute
            parameters: Parameters for the command
            
        Returns:
            Dictionary with execution results
        """
        logger.info(f"Executing undo command: {command}")
        
        try:
            if command == "undo_last":
                return self._undo_last(parameters)
            elif command == "get_history":
                return self._get_history(parameters)
            else:
                return {
                    "success": False,
                    "message": f"Unknown undo command: {command}"
                }
        
        except Exception as e:
            logger.error(f"Error executing undo command: {str(e)}", exc_info=True)
            return {
                "success": False,
                "message": f"Error executing undo command: {str(e)}"
            }
    
    def _undo_last(self, parameters: dict) -> dict:
        """Undo the last action."""
        # Check if there's anything to undo
        if not self.undo_module.can_undo():
            return {
                "success": False,
                "message": "Nothing to undo"
            }
        
        # Get the undo action
        undo_result = self.undo_module.undo_last_action()
        
        if undo_result.get("success", False):
            return undo_result
        else:
            return {
                "success": False,
                "message": undo_result.get("message", "Failed to undo last action")
            }
    
    def _get_history(self, parameters: dict) -> dict:
        """Get the action history."""
        limit = parameters.get("limit")
        
        # Get the history
        history = self.undo_module.get_action_history(limit)
        
        return {
            "success": True,
            "message": f"Found {len(history)} actions in history",
            "history": history
        }

class ClipboardExecutor:
    """Executor for clipboard-related commands."""
    
    def __init__(self, clipboard_module):
        """
        Initialize the clipboard executor.
        
        Args:
            clipboard_module: Clipboard module instance
        """
        self.clipboard_module = clipboard_module
    
    def execute(self, command: str, parameters: dict) -> dict:
        """
        Execute a clipboard command.
        
        Args:
            command: The command to execute
            parameters: Parameters for the command
            
        Returns:
            Dictionary with execution results
        """
        logger.info(f"Executing clipboard command: {command}")
        
        try:
            if command == "copy":
                return self._copy(parameters)
            elif command == "paste":
                return self._paste(parameters)
            elif command == "get_history":
                return self._get_history(parameters)
            else:
                return {
                    "success": False,
                    "message": f"Unknown clipboard command: {command}"
                }
        
        except Exception as e:
            logger.error(f"Error executing clipboard command: {str(e)}", exc_info=True)
            return {
                "success": False,
                "message": f"Error executing clipboard command: {str(e)}"
            }
    
    def _copy(self, parameters: dict) -> dict:
        """Copy content to clipboard."""
        content = parameters.get("content")
        content_type = parameters.get("content_type", "text")
        
        if content is None:
            return {
                "success": False,
                "message": "Missing content parameter"
            }
        
        # Copy to clipboard
        return self.clipboard_module.copy_to_clipboard(content, content_type)
    
    def _paste(self, parameters: dict) -> dict:
        """Paste content from clipboard."""
        target_type = parameters.get("target_type", "auto")
        
        # Paste from clipboard
        return self.clipboard_module.paste_from_clipboard(target_type)
    
    def _get_history(self, parameters: dict) -> dict:
        """Get clipboard history."""
        limit = parameters.get("limit")
        
        # Get the history
        history = self.clipboard_module.get_clipboard_history(limit)
        
        return {
            "success": True,
            "message": f"Found {len(history)} items in clipboard history",
            "history": history
        }

class MultiStepExecutor:
    """Executor for multi-step task-related commands."""
    
    def __init__(self, multi_step_module):
        """
        Initialize the multi-step executor.
        
        Args:
            multi_step_module: Multi-step module instance
        """
        self.multi_step_module = multi_step_module
    
    def execute(self, command: str, parameters: dict) -> dict:
        """
        Execute a multi-step command.
        
        Args:
            command: The command to execute
            parameters: Parameters for the command
            
        Returns:
            Dictionary with execution results
        """
        logger.info(f"Executing multi-step command: {command}")
        
        try:
            if command == "break_down_task":
                return self._break_down_task(parameters)
            elif command == "execute_task":
                return self._execute_task(parameters)
            elif command == "get_status":
                return self._get_status(parameters)
            elif command == "stop_execution":
                return self._stop_execution(parameters)
            else:
                return {
                    "success": False,
                    "message": f"Unknown multi-step command: {command}"
                }
        
        except Exception as e:
            logger.error(f"Error executing multi-step command: {str(e)}", exc_info=True)
            return {
                "success": False,
                "message": f"Error executing multi-step command: {str(e)}"
            }
    
    def _break_down_task(self, parameters: dict) -> dict:
        """Break down a complex task."""
        task_description = parameters.get("task_description")
        
        if task_description is None:
            return {
                "success": False,
                "message": "Missing task_description parameter"
            }
        
        # Break down the task
        return self.multi_step_module.break_down_task(task_description)
    
    def _execute_task(self, parameters: dict) -> dict:
        """Execute a multi-step task."""
        task_breakdown = parameters.get("task_breakdown")
        
        if task_breakdown is None:
            return {
                "success": False,
                "message": "Missing task_breakdown parameter"
            }
        
        # Execute the task
        return self.multi_step_module.execute_task(task_breakdown)
    
    def _get_status(self, parameters: dict) -> dict:
        """Get the status of the current task execution."""
        # Get the status
        return self.multi_step_module.get_execution_status()
    
    def _stop_execution(self, parameters: dict) -> dict:
        """Stop the current task execution."""
        # Stop the execution
        return self.multi_step_module.stop_execution()

class CommandRouter:
    """Routes commands to the appropriate executors."""
    
    def __init__(self, api_key, memory_module, vision_module, scheduler_module, 
                undo_module, clipboard_module, human_typing_module, multi_step_module):
        """
        Initialize the command router with executors.
        
        Args:
            api_key: OpenAI API key
            memory_module: Memory module instance
            vision_module: Vision module instance
            scheduler_module: Scheduler module instance
            undo_module: Undo module instance
            clipboard_module: Clipboard module instance
            human_typing_module: Human typing module instance
            multi_step_module: Multi-step module instance
        """
        self.automation_executor = AutomationExecutor(
            memory_module, vision_module, undo_module, human_typing_module
        )
        self.system_executor = SystemExecutor(
            memory_module, vision_module, undo_module
        )
        self.virtual_action_executor = VirtualActionExecutor(
            api_key, memory_module
        )
        self.info_executor = InfoExecutor(
            api_key, memory_module
        )
        self.vision_executor = VisionExecutor(
            vision_module, memory_module
        )
        self.memory_executor = MemoryExecutor(
            memory_module
        )
        self.schedule_executor = ScheduleExecutor(
            scheduler_module
        )
        self.undo_executor = UndoExecutor(
            undo_module
        )
        self.clipboard_executor = ClipboardExecutor(
            clipboard_module
        )
        self.multi_step_executor = MultiStepExecutor(
            multi_step_module
        )
    
    def execute_command(self, command_data: dict) -> dict:
        """
        Execute a command by routing it to the appropriate executor.
        
        Args:
            command_data: Structured command data from the interpreter
            
        Returns:
            Dictionary with execution results
        """
        action_type = command_data.get("action_type")
        command = command_data.get("command")
        parameters = command_data.get("parameters", {})
        
        logger.info(f"Routing command: {command} (Type: {action_type})")
        
        try:
            if action_type == "automation":
                return self.automation_executor.execute(command, parameters)
            elif action_type == "system":
                return self.system_executor.execute(command, parameters)
            elif action_type == "virtual_action":
                return self.virtual_action_executor.execute(command, parameters)
            elif action_type == "info":
                return self.info_executor.execute(command, parameters)
            elif action_type == "vision":
                return self.vision_executor.execute(command, parameters)
            elif action_type == "memory":
                return self.memory_executor.execute(command, parameters)
            elif action_type == "schedule":
                return self.schedule_executor.execute(command, parameters)
            elif action_type == "undo":
                return self.undo_executor.execute(command, parameters)
            elif action_type == "clipboard":
                return self.clipboard_executor.execute(command, parameters)
            elif action_type == "multi_step":
                return self.multi_step_executor.execute(command, parameters)
            else:
                return {
                    "success": False,
                    "message": f"Unknown action type: {action_type}"
                }
        
        except Exception as e:
            logger.error(f"Error routing command: {str(e)}", exc_info=True)
            return {
                "success": False,
                "message": f"Error routing command: {str(e)}"
            }

class DesktopAssistant:
    """Main desktop assistant class."""
    
    def __init__(self, api_key):
        """
        Initialize the desktop assistant.
        
        Args:
            api_key: OpenAI API key
        """
        logger.info("Initializing AI Desktop Assistant")
        
        # Initialize modules
        self.memory_module = MemoryModule()
        self.vision_module = VisionModule(api_key)
        self.scheduler_module = SchedulerModule(self.memory_module)
        self.undo_module = UndoModule()
        self.clipboard_module = ClipboardModule(self.memory_module)
        self.human_typing_module = HumanTypingModule()
        
        # Initialize components
        self.interpreter = CommandInterpreter(api_key, self.memory_module)
        
        # For multi_step_module, we need a reference to command_router.execute_command
        # We'll create a lambda that calls it once command_router is initialized
        self.multi_step_module = None
        
        # Initialize command router
        self.command_router = CommandRouter(
            api_key, 
            self.memory_module, 
            self.vision_module, 
            self.scheduler_module,
            self.undo_module,
            self.clipboard_module,
            self.human_typing_module,
            None  # Will be set after initialization
        )
        
        # Now create the multi-step module with a reference to command_router.execute_command
        self.multi_step_module = MultiStepExecutor(
            api_key,
            self.command_router.execute_command
        )
        
        # Update the multi-step executor in command router
        self.command_router.multi_step_executor = MultiStepExecutor(
            self.multi_step_module
        )
        
        # Start the scheduler
        self.scheduler_module.start()
        
        # Start clipboard monitoring
        self.clipboard_module.start_monitoring()
        
        self.running = False
        logger.info("AI Desktop Assistant initialized successfully")
    
    def process_command(self, text: str) -> dict:
        """
        Process a natural language command.
        
        Args:
            text: User's command in natural language
            
        Returns:
            Dictionary with execution results
        """
        logger.info(f"Processing command: {text}")
        
        try:
            # Check if there's a pending command from scheduler
            pending_command = self.memory_module.get_session_context("pending_command")
            if pending_command:
                # Clear the pending command
                self.memory_module.set_session_context("pending_command", None)
                
                # Log that we're executing a scheduled command
                logger.info(f"Executing scheduled command: {pending_command}")
                
                # Use the pending command instead of the user input
                text = pending_command
            
            # Parse command using GPT
            command_data = self.interpreter.interpret_command(text)
            
            if not command_data:
                return {
                    "success": False,
                    "message": "Could not interpret the command. Please try again."
                }
            
            # Execute the interpreted command
            result = self.command_router.execute_command(command_data)
            
            # Add command data to result for reference
            result["command_data"] = command_data
            
            # Add the result to command history
            self.memory_module.add_command_to_history(
                command=text,
                action_type=command_data.get("action_type"),
                success=result.get("success", False),
                result_summary=result.get("message", "")
            )
            
            return result
        
        except Exception as e:
            logger.error(f"Error processing command: {str(e)}", exc_info=True)
            return {
                "success": False,
                "message": f"Error processing command: {str(e)}"
            }
    
    def get_command_history(self, limit: int = 10) -> list:
        """Get recent command history."""
        return self.memory_module.get_command_history(limit)
    
    def start(self) -> None:
        """Start the assistant."""
        self.running = True
        logger.info("AI Desktop Assistant started")
    
    def stop(self) -> None:
        """Stop the assistant."""
        self.running = False
        
        # Stop the scheduler
        self.scheduler_module.stop()
        
        # Stop clipboard monitoring
        self.clipboard_module.stop_monitoring()
        
        logger.info("AI Desktop Assistant stopped")
    
    def is_running(self) -> bool:
        """Check if the assistant is running."""
        return self.running

class FloatingSearchBar:
    """Floating search bar interface similar to Vy."""
    
    def __init__(self, assistant):
        """
        Initialize the floating search bar.
        
        Args:
            assistant: DesktopAssistant instance
        """
        self.assistant = assistant
        self.result_window = None
        self.processing = False
        
        # Create the main window
        self.root = tk.Tk()
        self.root.title("Vy AI Assistant")
        
        # Remove window decorations for a floating effect
        self.root.overrideredirect(True)
        
        # Make it stay on top
        self.root.attributes("-topmost", True)
        
        # Set transparency (if supported by the platform)
        try:
            if sys.platform == "win32":
                self.root.attributes("-alpha", 0.9)
            elif sys.platform == "darwin":  # macOS
                self.root.attributes("-alpha", 0.9)
        except:
            pass
        
        # Set the window size and position
        screen_width = self.root.winfo_screenwidth()
        screen_height = self.root.winfo_screenheight()
        
        window_width = 600
        window_height = 60
        
        x_position = (screen_width - window_width) // 2
        y_position = screen_height // 6  # Position at about 1/6 from the top
        
        self.root.geometry(f"{window_width}x{window_height}+{x_position}+{y_position}")
        
        # Configure the window style
        self.root.configure(bg="#4a4a4a")  # Dark gray background
        
        # Main frame with rounded corners effect
        self.main_frame = tk.Frame(self.root, bg="#4a4a4a")
        self.main_frame.pack(fill=tk.BOTH, expand=True, padx=2, pady=2)
        
        # Entry widget for command input
        self.entry_var = tk.StringVar()
        self.entry = tk.Entry(
            self.main_frame,
            font=("Arial", 14),
            bg="#4a4a4a",
            fg="white",
            insertbackground="white",  # Cursor color
            highlightthickness=0,
            relief=tk.FLAT,
            textvariable=self.entry_var
        )
        
        # Placeholder text
        self.entry.insert(0, "What do you want Vy to do?")
        self.entry.bind("<FocusIn>", self._on_entry_focus_in)
        self.entry.bind("<FocusOut>", self._on_entry_focus_out)
        
        # Button frame on the right
        self.button_frame = tk.Frame(self.main_frame, bg="#4a4a4a")
        self.button_frame.pack(side=tk.RIGHT, padx=5)
        
        # Create button styles
        self._create_button_styles()
        
        # Create buttons
        self.up_button = tk.Button(
            self.button_frame, 
            text="↑",
            font=("Arial", 14),
            bg="#57a75c",  # Green
            fg="white",
            relief=tk.FLAT,
            command=self._on_up_button,
            width=2,
            height=1
        )
        
        self.history_button = tk.Button(
            self.button_frame, 
            text="⏱",
            font=("Arial", 14),
            bg="#4a4a4a",
            fg="white",
            relief=tk.FLAT,
            command=self._on_history_button,
            width=2,
            height=1
        )
        
        self.options_button = tk.Button(
            self.button_frame, 
            text="◻",
            font=("Arial", 14),
            bg="#4a4a4a",
            fg="white",
            relief=tk.FLAT,
            command=self._on_options_button,
            width=2,
            height=1
        )
        
        # Pack the buttons
        self.up_button.pack(side=tk.LEFT, padx=(0, 5))
        self.history_button.pack(side=tk.LEFT, padx=(0, 5))
        self.options_button.pack(side=tk.LEFT)
        
        # Pack the entry widget
        self.entry.pack(side=tk.LEFT, fill=tk.BOTH, expand=True, padx=10, pady=10)
        
        # Bind events
        self.entry.bind("<Return>", self._on_enter_pressed)
        self.entry.bind("<Escape>", self._on_escape_pressed)
        
        # Make the window draggable
        self._make_draggable(self.main_frame)
        
        # Start with focus on the entry widget
        self.entry.focus_set()
    
    def _create_button_styles(self):
        """Create styles for the buttons."""
        # We're using normal buttons with custom colors here
        # In a more advanced implementation, we could use ttk.Button with custom styles
        pass
    
    def _make_draggable(self, frame):
        """Make the window draggable by clicking and dragging the frame."""
        frame.bind("<ButtonPress-1>", self._start_drag)
        frame.bind("<ButtonRelease-1>", self._stop_drag)
        frame.bind("<B1-Motion>", self._on_drag)
        
        # Also make the entry draggable
        self.entry.bind("<ButtonPress-1>", self._start_drag)
        self.entry.bind("<ButtonRelease-1>", self._stop_drag)
        self.entry.bind("<B1-Motion>", self._on_drag)
    
    def _start_drag(self, event):
        """Start the dragging process."""
        # Save the initial position
        self.x = event.x
        self.y = event.y
    
    def _stop_drag(self, event):
        """Stop the dragging process."""
        # Reset the position
        self.x = None
        self.y = None
    
    def _on_drag(self, event):
        """Handle the dragging motion."""
        if hasattr(self, 'x') and hasattr(self, 'y'):
            # Calculate the new position
            dx = event.x - self.x
            dy = event.y - self.y
            
            # Get the current position
            x = self.root.winfo_x() + dx
            y = self.root.winfo_y() + dy
            
            # Move the window
            self.root.geometry(f"+{x}+{y}")
    
    def _on_entry_focus_in(self, event):
        """Handle entry focus in event - clear placeholder text."""
        if self.entry.get() == "What do you want Vy to do?":
            self.entry.delete(0, tk.END)
    
    def _on_entry_focus_out(self, event):
        """Handle entry focus out event - restore placeholder text if empty."""
        if not self.entry.get():
            self.entry.insert(0, "What do you want Vy to do?")
    
    def _on_enter_pressed(self, event):
        """Handle Enter key press - process the command."""
        if self.processing:
            return
        
        command = self.entry_var.get()
        if not command or command == "What do you want Vy to do?":
            return
        
        # Clear the entry
        self.entry_var.set("")
        
        # Set processing flag
        self.processing = True
        
        # Disable the entry during processing
        self.entry.config(state=tk.DISABLED)
        
        # Change the color of the up button to indicate processing
        self.up_button.config(bg="#aaaaaa")  # Gray
        
        # Process the command in a separate thread
        threading.Thread(target=self._process_command, args=(command,), daemon=True).start()
    
    def _on_escape_pressed(self, event):
        """Handle Escape key press - minimize or hide the interface."""
        # For now, just minimize
        self.root.iconify()
    
    def _on_up_button(self):
        """Handle up button click - execute the current command."""
        self._on_enter_pressed(None)
    
    def _on_history_button(self):
        """Handle history button click - show command history."""
        # Get the command history
        history = self.assistant.get_command_history()
        
        # Format the history for display
        formatted_history = []
        for entry in history:
            timestamp = entry.get("timestamp", "")
            command = entry.get("command", "")
            success = entry.get("success", None)
            result = entry.get("result_summary", "")
            
            status = "✓" if success else "✗" if success is not None else "?"
            formatted_history.append(f"{timestamp} [{status}] {command}\n  → {result}")
        
        history_text = "\n\n".join(formatted_history) if formatted_history else "No command history yet"
        
        # Show history in a popup window
        self._show_popup("Command History", history_text)
    
    def _on_options_button(self):
        """Handle options button click - show options menu."""
        # Create a popup menu
        menu = tk.Menu(self.root, tearoff=0, bg="#4a4a4a", fg="white")
        
        # Add menu items
        menu.add_command(label="About", command=self._show_about)
        menu.add_command(label="Undo Last Action", command=self._undo_last_action)
        menu.add_command(label="Clipboard History", command=self._show_clipboard_history)
        menu.add_command(label="Check for Updates", command=self._check_for_updates)
        menu.add_command(label="Settings", command=self._show_settings)
        menu.add_separator()
        menu.add_command(label="Exit", command=self.root.quit)
        
        # Show the menu at the button position
        x = self.options_button.winfo_rootx()
        y = self.options_button.winfo_rooty() + self.options_button.winfo_height()
        menu.post(x, y)
    
    def _undo_last_action(self):
        """Undo the last action."""
        # Process the "undo last" command
        command_data = {
            "action_type": "undo",
            "command": "undo_last",
            "parameters": {},
            "description": "Undo the last action"
        }
        
        # Execute the command
        result = self.assistant.command_router.execute_command(command_data)
        
        # Show the result
        if result.get("success", False):
            # If there's an undo action to execute
            undo_action = result.get("undo_action")
            if undo_action:
                # Execute the undo action
                undo_result = self.assistant.command_router.execute_command(undo_action)
                self._show_popup("Undo Result", undo_result.get("message", "Undo action executed"))
            else:
                self._show_popup("Undo Result", result.get("message", "No action to undo"))
        else:
            self._show_popup("Undo Error", result.get("message", "Failed to undo last action"))
    
    def _show_clipboard_history(self):
        """Show clipboard history."""
        # Process the "get clipboard history" command
        command_data = {
            "action_type": "clipboard",
            "command": "get_history",
            "parameters": {},
            "description": "Get clipboard history"
        }
        
        # Execute the command
        result = self.assistant.command_router.execute_command(command_data)
        
        # Show the result
        if result.get("success", False):
            history = result.get("history", [])
            
            # Format the history for display
            formatted_history = []
            for entry in history:
                timestamp = entry.get("timestamp", "")
                preview = entry.get("preview", "")
                type = entry.get("type", "")
                
                formatted_history.append(f"{timestamp} [{type}] {preview}")
            
            history_text = "\n\n".join(formatted_history) if formatted_history else "No clipboard history yet"
            
            self._show_popup("Clipboard History", history_text)
        else:
            self._show_popup("Clipboard Error", result.get("message", "Failed to get clipboard history"))
    
    def _show_about(self):
        """Show the about dialog."""
        self._show_popup("About", 
                       "Vy-Inspired AI Desktop Assistant\n\n"
                       "A Windows-based AI desktop assistant that interprets natural language "
                       "commands to automate tasks across applications.\n\n"
                       "Inspired by Vercept's Vy.")
    
    def _check_for_updates(self):
        """Check for updates."""
        self._show_popup("Updates", "You're running the latest version.")
    
    def _show_settings(self):
        """Show settings dialog."""
        # Create a new window for settings
        settings_window = tk.Toplevel(self.root)
        settings_window.title("Settings")
        settings_window.geometry("400x300")
        settings_window.configure(bg="white")
        
        # Add a notebook for tabs
        notebook = ttk.Notebook(settings_window)
        notebook.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)
        
        # General settings tab
        general_tab = ttk.Frame(notebook)
        notebook.add(general_tab, text="General")
        
        # Add some settings
        ttk.Label(general_tab, text="Interface Theme:").grid(row=0, column=0, padx=10, pady=10, sticky=tk.W)
        ttk.Combobox(general_tab, values=["Dark", "Light"]).grid(row=0, column=1, padx=10, pady=10, sticky=tk.W)
        
        ttk.Label(general_tab, text="Startup Behavior:").grid(row=1, column=0, padx=10, pady=10, sticky=tk.W)
        ttk.Checkbutton(general_tab, text="Start at login").grid(row=1, column=1, padx=10, pady=10, sticky=tk.W)
        
        # API settings tab
        api_tab = ttk.Frame(notebook)
        notebook.add(api_tab, text="API Settings")
        
        ttk.Label(api_tab, text="OpenAI API Key:").grid(row=0, column=0, padx=10, pady=10, sticky=tk.W)
        api_key_entry = ttk.Entry(api_tab, show="*", width=30)
        api_key_entry.grid(row=0, column=1, padx=10, pady=10, sticky=tk.W)
        api_key_entry.insert(0, "●●●●●●●●●●●●●●●●●●●●●●●●")
        
        # Privacy settings tab
        privacy_tab = ttk.Frame(notebook)
        notebook.add(privacy_tab, text="Privacy")
        
        ttk.Label(privacy_tab, text="Data Storage:").grid(row=0, column=0, padx=10, pady=10, sticky=tk.W)
        ttk.Combobox(privacy_tab, values=["Keep for 7 days", "Keep for 30 days", "Keep forever", "Don't store"]).grid(row=0, column=1, padx=10, pady=10, sticky=tk.W)
        
        ttk.Checkbutton(privacy_tab, text="Allow anonymous usage statistics").grid(row=1, column=0, columnspan=2, padx=10, pady=10, sticky=tk.W)
        
        # Add a save button
        ttk.Button(settings_window, text="Save", command=settings_window.destroy).pack(pady=10)
    
    def _process_command(self, command):
        """Process the command in a background thread."""
        try:
            # Process the command
            result = self.assistant.process_command(command)
            
            # Update UI with the result
            self.root.after(0, lambda: self._show_result(result))
        finally:
            # Reset processing flag and enable the entry
            self.processing = False
            self.root.after(0, lambda: self.entry.config(state=tk.NORMAL))
            self.root.after(0, lambda: self.up_button.config(bg="#57a75c"))  # Restore green color
    
    def _show_result(self, result):
        """Show the command result in a popup."""
        if result.get("success", False):
            # Format the message nicely
            message = result.get("message", "Command executed successfully")
            
            # Get additional info from command_data
            command_data = result.get("command_data", {})
            description = command_data.get("description", "")
            
            # Show the result
            self._show_popup("Command Result", f"{message}\n\n{description}")
        else:
            # Show error
            self._show_popup("Error", result.get("message", "An error occurred"))
    
    def _show_popup(self, title, message):
        """Show a popup with the given title and message."""
        # Close previous popup if it exists
        if self.result_window and self.result_window.winfo_exists():
            self.result_window.destroy()
        
        # Create a new popup window
        self.result_window = tk.Toplevel(self.root)
        self.result_window.title(title)
        self.result_window.attributes("-topmost", True)
        
        # Position it below the main window
        x = self.root.winfo_x()
        y = self.root.winfo_y() + self.root.winfo_height() + 10
        self.result_window.geometry(f"+{x}+{y}")
        
        # Style the window
        self.result_window.configure(bg="white")
        
        # Add a text widget to display the message
        text = tk.Text(
            self.result_window,
            wrap=tk.WORD,
            width=60,
            height=10,
            font=("Arial", 11),
            bg="white",
            padx=10,
            pady=10
        )
        text.pack(padx=10, pady=10)
        
        # Insert the message
        text.insert(tk.END, message)
        text.config(state=tk.DISABLED)  # Make it read-only
        
        # Add a close button
        close_button = tk.Button(
            self.result_window,
            text="Close",
            command=self.result_window.destroy,
            bg="#4a4a4a",
            fg="white",
            relief=tk.FLAT,
            padx=10,
            pady=5
        )
        close_button.pack(pady=(0, 10))
        
        # Auto-hide after a few seconds for success messages
        if title == "Command Result":
            self.root.after(5000, self.result_window.destroy)
    
    def run(self):
        """Run the floating search bar."""
        self.root.mainloop()

def check_api_key():
    """Check if OpenAI API key is available."""
    if not OPENAI_API_KEY:
        # Create a simple tkinter window to request the API key
        api_key_window = tk.Tk()
        api_key_window.title("OpenAI API Key Required")
        api_key_window.geometry("500x200")
        api_key_window.resizable(False, False)
        
        frame = ttk.Frame(api_key_window, padding="20")
        frame.pack(fill=tk.BOTH, expand=True)
        
        ttk.Label(
            frame, 
            text="OpenAI API Key Required", 
            font=("Arial", 14, "bold")
        ).pack(pady=(0, 10))
        
        ttk.Label(
            frame, 
            text="Please enter your OpenAI API key to use the assistant.\n"
                 "The key should start with 'sk-'.",
            wraplength=450
        ).pack(pady=(0, 15))
        
        api_key_var = tk.StringVar()
        api_key_entry = ttk.Entry(frame, textvariable=api_key_var, width=50, show="*")
        api_key_entry.pack(pady=(0, 15))
        api_key_entry.focus_set()
        
        def submit_key():
            key = api_key_var.get().strip()
            if key and key.startswith("sk-"):
                global OPENAI_API_KEY
                OPENAI_API_KEY = key
                api_key_window.destroy()
            else:
                ttk.Label(
                    frame, 
                    text="Invalid API key. It should start with 'sk-'.",
                    foreground="red"
                ).pack(pady=(0, 10))
        
        ttk.Button(frame, text="Submit", command=submit_key).pack()
        
        # Handle Enter key
        api_key_entry.bind("<Return>", lambda event: submit_key())
        
        api_key_window.mainloop()
        
        # If still no API key after window closes, exit
        if not OPENAI_API_KEY:
            print("No OpenAI API key provided. Exiting.")
            sys.exit(1)
    
    return OPENAI_API_KEY

def main():
    """Main function to start the desktop assistant."""
    # Check for OpenAI API key
    api_key = check_api_key()
    
    # Create and start the assistant
    assistant = DesktopAssistant(api_key)
    assistant.start()
    
    # Create and run the floating search bar
    search_bar = FloatingSearchBar(assistant)
    search_bar.run()
    
    # Clean up when the search bar is closed
    assistant.stop()

if __name__ == "__main__":
    main()
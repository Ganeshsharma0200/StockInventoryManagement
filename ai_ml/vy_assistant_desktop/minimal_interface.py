"""
Minimal floating search bar interface for AI Desktop Assistant.
Similar to Vy's minimalist design.
"""
import os
import sys
import logging
import json
import time
import threading
import tkinter as tk
from tkinter import ttk
from PIL import Image, ImageTk
import pyautogui
from openai import OpenAI

# Configure logging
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
    
    def __init__(self, api_key):
        """Initialize the command interpreter."""
        self.openai_client = OpenAI(api_key=api_key)
        self.system_prompt = """
        You are an AI assistant that converts natural language commands into structured commands.
        
        The output should be a JSON object with the following structure:
        {
            "action_type": "automation", // One of: automation, system, virtual_action, info
            "command": "specific_command", // Specific command to execute
            "parameters": {}, // Dictionary of parameters for the command
            "description": "Human-readable description of the command"
        }
        
        Available action types:
        - automation: Actions that control the mouse and keyboard
        - system: Actions that interact with the operating system
        - virtual_action: Virtual actions like calculations or weather info
        - info: Providing information on topics
        
        Common automation commands:
        - click: Click at a position (params: x, y)
        - double_click: Double-click at a position (params: x, y)
        - right_click: Right-click at a position (params: x, y)
        - move_mouse: Move mouse to a position (params: x, y)
        - drag_mouse: Drag mouse from current position to target (params: x, y)
        - type_text: Type text (params: text)
        - press_key: Press keyboard key(s) (params: key or keys [list])
        - scroll: Scroll the mouse wheel (params: clicks)
        
        Common system commands:
        - open_app: Open an application (params: app_name)
        - close_app: Close an application (params: app_name)
        - take_screenshot: Take a screenshot (params: file_path)
        
        Be precise and ensure parameters match the expected format for each command.
        """
    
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
            # Create the chat completion request
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=[
                    {"role": "system", "content": self.system_prompt},
                    {"role": "user", "content": f"Convert this command to a structured command: {text}"}
                ],
                response_format={"type": "json_object"},
                temperature=0.2  # Lower temperature for more deterministic outputs
            )
            
            # Parse the response
            content = response.choices[0].message.content
            if content is not None:
                result = json.loads(content)
                logger.debug(f"Interpreted command: {result}")
                
                # Validate the result
                if self._validate_command(result):
                    return result
                else:
                    logger.warning(f"Invalid command structure: {result}")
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
        valid_action_types = ['automation', 'system', 'virtual_action', 'info']
        if command['action_type'] not in valid_action_types:
            return False
        
        # Ensure parameters is a dictionary
        if not isinstance(command['parameters'], dict):
            return False
        
        return True

class AutomationExecutor:
    """Executor for desktop automation commands."""
    
    def __init__(self):
        """Initialize the automation executor."""
        logger.info("Initializing AutomationExecutor")
        # Get screen size
        self.screen_width, self.screen_height = pyautogui.size()
        logger.info(f"Screen size: {self.screen_width}x{self.screen_height}")
        
        # Configure PyAutoGUI settings
        pyautogui.FAILSAFE = True  # Move mouse to upper-left corner to abort
        pyautogui.PAUSE = 0.1  # Add a short pause between PyAutoGUI commands
    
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
    
    def _click(self, parameters: dict) -> dict:
        """Perform a mouse click."""
        x = parameters.get("x")
        y = parameters.get("y")
        
        if x is None or y is None:
            return {
                "success": False,
                "message": "Missing x, y coordinates for click"
            }
        
        pyautogui.click(x, y)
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
        
        interval = parameters.get("interval", 0.05)
        pyautogui.write(text, interval=interval)
        return {
            "success": True,
            "message": f"Typed text: '{text}'"
        }
    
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
            pyautogui.press(key)
            return {
                "success": True,
                "message": f"Pressed key: {key}"
            }
        
        if keys and isinstance(keys, list):
            pyautogui.hotkey(*keys)
            return {
                "success": True,
                "message": f"Pressed key combination: {'+'.join(keys)}"
            }
        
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
            if command == "open_app":
                return self._open_app(parameters)
            elif command == "close_app":
                return self._close_app(parameters)
            elif command == "take_screenshot":
                return self._take_screenshot(parameters)
            else:
                return {
                    "success": False,
                    "message": f"Unknown system command: {command}"
                }
        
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
            
            return {
                "success": True,
                "message": f"Opened application: {app_name}"
            }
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
            screenshot = pyautogui.screenshot()
            screenshot.save(file_path)
            
            return {
                "success": True,
                "message": f"Screenshot saved to: {file_path}",
                "file_path": file_path
            }
        except Exception as e:
            return {
                "success": False,
                "message": f"Failed to take screenshot: {str(e)}"
            }

class VirtualActionExecutor:
    """Executor for virtual actions like calculations or information retrieval."""
    
    def __init__(self, api_key):
        """Initialize the virtual action executor."""
        self.openai_client = OpenAI(api_key=api_key)
    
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

class InfoExecutor:
    """Executor for information retrieval commands."""
    
    def __init__(self, api_key):
        """Initialize the info executor."""
        self.openai_client = OpenAI(api_key=api_key)
    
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
            
            return {
                "success": True,
                "message": information,
                "topic": topic
            }
        
        except Exception as e:
            return {
                "success": False,
                "message": f"Error retrieving information: {str(e)}"
            }

class CommandRouter:
    """Routes commands to the appropriate executors."""
    
    def __init__(self, api_key):
        """Initialize the command router with executors."""
        self.automation_executor = AutomationExecutor()
        self.system_executor = SystemExecutor()
        self.virtual_action_executor = VirtualActionExecutor(api_key)
        self.info_executor = InfoExecutor(api_key)
    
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
        """Initialize the desktop assistant."""
        logger.info("Initializing AI Desktop Assistant")
        self.interpreter = CommandInterpreter(api_key)
        self.command_router = CommandRouter(api_key)
        self.command_history = []
        self.running = False
    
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
            # Store command in history
            self.command_history.append({
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
                "command": text
            })
            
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
            
            return result
        
        except Exception as e:
            logger.error(f"Error processing command: {str(e)}", exc_info=True)
            return {
                "success": False,
                "message": f"Error processing command: {str(e)}"
            }
    
    def get_command_history(self, limit: int = 10) -> list:
        """Get recent command history."""
        return self.command_history[-limit:] if self.command_history else []
    
    def start(self) -> None:
        """Start the assistant."""
        self.running = True
        logger.info("AI Desktop Assistant started")
    
    def stop(self) -> None:
        """Stop the assistant."""
        self.running = False
        logger.info("AI Desktop Assistant stopped")
    
    def is_running(self) -> bool:
        """Check if the assistant is running."""
        return self.running

class FloatingSearchBar:
    """Floating search bar interface similar to Vy."""
    
    def __init__(self, assistant):
        """Initialize the floating search bar."""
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
        if sys.platform == "win32":
            self.root.attributes("-alpha", 0.9)
        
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
        
        # Show history in a popup window
        self._show_popup("Command History", '\n'.join([f"{h.get('timestamp')}: {h.get('command')}" for h in history]) or "No history yet")
    
    def _on_options_button(self):
        """Handle options button click - show options menu."""
        # Show options menu
        self._show_popup("Options", "Options menu would appear here")
    
    def _process_command(self, command):
        """Process the command in a background thread."""
        try:
            # Process the command
            result = self.assistant.process_command(command)
            
            # Update UI with the result
            self.root.after(0, lambda: self._show_result(result))
        finally:
            # Reset processing flag
            self.processing = False
    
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
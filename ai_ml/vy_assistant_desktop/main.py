"""
Main entry point for the AI Desktop Assistant.
This creates a standalone desktop application with GUI.
"""
import os
import sys
import logging
import tkinter as tk
from tkinter import ttk, scrolledtext
import threading
import json
import time
from PIL import Image, ImageTk
import pyautogui
from openai import OpenAI
try:
    from agent.config import OPENAI_API_KEY as CONFIG_API_KEY
except ImportError:
    CONFIG_API_KEY = None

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
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY") or CONFIG_API_KEY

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
            
            result = response.choices[0].message.content.strip()
            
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
            
            weather_info = response.choices[0].message.content
            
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
            
            translated_text = response.choices[0].message.content
            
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
            
            information = response.choices[0].message.content
            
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

class AssistantGUI:
    """GUI for the AI Desktop Assistant."""
    
    def __init__(self, root, assistant):
        """Initialize the GUI."""
        self.root = root
        self.assistant = assistant
        self.processing = False
        
        # Set up the main window
        self.root.title("AI Desktop Assistant")
        self.root.geometry("800x600")
        self.root.minsize(600, 400)
        
        # Create a custom icon for the window
        self._create_icon()
        
        # Set up the GUI components
        self._setup_ui()
        
        # Apply styling
        self._apply_theme()
    
    def _create_icon(self):
        """Create a custom icon for the application."""
        try:
            # Check if icon file exists
            if os.path.exists("generated-icon.png"):
                icon = tk.PhotoImage(file="generated-icon.png")
                self.root.iconphoto(True, icon)
        except Exception as e:
            logger.error(f"Error setting application icon: {str(e)}")
    
    def _setup_ui(self):
        """Set up the user interface."""
        # Create main frame
        main_frame = ttk.Frame(self.root, padding="10")
        main_frame.pack(fill=tk.BOTH, expand=True)
        
        # Title label
        title_label = ttk.Label(
            main_frame, 
            text="AI Desktop Assistant", 
            font=("Arial", 16, "bold")
        )
        title_label.pack(pady=(0, 10))
        
        # Create output text area
        self.output_frame = ttk.LabelFrame(main_frame, text="Assistant Output")
        self.output_frame.pack(fill=tk.BOTH, expand=True, pady=(0, 10))
        
        self.output_text = scrolledtext.ScrolledText(
            self.output_frame, 
            wrap=tk.WORD, 
            width=80, 
            height=15,
            font=("Arial", 10)
        )
        self.output_text.pack(fill=tk.BOTH, expand=True, padx=5, pady=5)
        self.output_text.config(state=tk.DISABLED)
        
        # Add initial welcome message
        self._append_to_output("AI Desktop Assistant is ready. Type a command and press Enter or click Send.")
        self._append_to_output("\nTry commands like:")
        self._append_to_output("- \"Open Calculator\"")
        self._append_to_output("- \"Take a screenshot\"")
        self._append_to_output("- \"Move the mouse to x=500, y=300\"")
        self._append_to_output("- \"Tell me about artificial intelligence\"")
        
        # Create input area
        input_frame = ttk.Frame(main_frame)
        input_frame.pack(fill=tk.X, pady=(0, 10))
        
        self.input_entry = ttk.Entry(
            input_frame, 
            font=("Arial", 11)
        )
        self.input_entry.pack(side=tk.LEFT, fill=tk.X, expand=True)
        self.input_entry.bind("<Return>", self._on_send)
        self.input_entry.focus_set()
        
        # Send button
        self.send_button = ttk.Button(
            input_frame, 
            text="Send", 
            command=self._on_send
        )
        self.send_button.pack(side=tk.RIGHT, padx=(10, 0))
        
        # Status bar
        self.status_var = tk.StringVar()
        self.status_var.set("Ready")
        self.status_bar = ttk.Label(
            main_frame, 
            textvariable=self.status_var,
            relief=tk.SUNKEN, 
            anchor=tk.W
        )
        self.status_bar.pack(fill=tk.X, side=tk.BOTTOM)
        
        # Configure grid weights
        main_frame.columnconfigure(0, weight=1)
        main_frame.rowconfigure(1, weight=1)
    
    def _apply_theme(self):
        """Apply a modern theme to the UI."""
        # This is a simplified theming approach
        bg_color = "#f5f5f5"
        text_bg = "#ffffff"
        text_fg = "#333333"
        
        self.root.configure(background=bg_color)
        self.output_text.configure(bg=text_bg, fg=text_fg)
    
    def _append_to_output(self, text):
        """Append text to the output widget."""
        self.output_text.config(state=tk.NORMAL)
        self.output_text.insert(tk.END, f"\n{text}")
        self.output_text.see(tk.END)
        self.output_text.config(state=tk.DISABLED)
    
    def _on_send(self, event=None):
        """Handle send button click or Enter key press."""
        if self.processing:
            return
        
        command = self.input_entry.get().strip()
        if not command:
            return
        
        # Clear input
        self.input_entry.delete(0, tk.END)
        
        # Show user command
        self._append_to_output(f"\n\nYou: {command}")
        
        # Process in a separate thread to keep UI responsive
        self._set_processing(True)
        threading.Thread(target=self._process_command, args=(command,), daemon=True).start()
    
    def _process_command(self, command):
        """Process a command in a separate thread."""
        # Update status
        self.status_var.set("Processing command...")
        
        # Process the command
        result = self.assistant.process_command(command)
        
        # Update UI with result
        self.root.after(0, lambda: self._update_ui_with_result(result))
    
    def _update_ui_with_result(self, result):
        """Update UI with command result."""
        if result.get("success", False):
            self._append_to_output(f"\nAssistant: {result.get('message', 'Command executed successfully')}")
            
            # Display additional information if available
            command_data = result.get("command_data", {})
            if "description" in command_data:
                self._append_to_output(f"\n(Action: {command_data['description']})")
        else:
            self._append_to_output(f"\nAssistant: Error - {result.get('message', 'Command failed')}")
        
        # Reset processing state
        self._set_processing(False)
        self.status_var.set("Ready")
    
    def _set_processing(self, processing):
        """Set the processing state and update UI accordingly."""
        self.processing = processing
        state = tk.DISABLED if processing else tk.NORMAL
        self.input_entry.config(state=state)
        self.send_button.config(state=state)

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
    
    # Create GUI
    root = tk.Tk()
    AssistantGUI(root, assistant)
    
    # Start the GUI main loop
    root.mainloop()
    
    # Clean up when GUI is closed
    assistant.stop()

if __name__ == "__main__":
    main()
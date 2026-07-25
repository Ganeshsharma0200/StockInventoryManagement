"""
Configuration module.
Contains configuration values for the AI desktop agent.
"""
import os
import logging
from typing import Dict, Any

# API Keys
API_KEY_FILE_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'dist', 'api.txt')
OPENAI_API_KEY = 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

if os.path.exists(API_KEY_FILE_PATH):
    try:
        with open(API_KEY_FILE_PATH, 'r') as f:
            key_from_file = f.read().strip()
            if key_from_file:
                OPENAI_API_KEY = key_from_file
                logging.info("Loaded OpenAI API key from dist/api.txt")
            else:
                logging.warning(f"API key file {API_KEY_FILE_PATH} is empty.")
    except Exception as e:
        logging.warning(f"Could not read API key from {API_KEY_FILE_PATH}: {e}")

if not OPENAI_API_KEY:
    OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY")
    if OPENAI_API_KEY:
        logging.info("Loaded OpenAI API key from environment variable.")
    # If still not found, openai_client.py will use a placeholder and log a warning.

# Logging configuration
LOGGING_LEVEL = os.environ.get("LOGGING_LEVEL", "INFO")
if LOGGING_LEVEL == "DEBUG":
    LOGGING_LEVEL = logging.DEBUG
elif LOGGING_LEVEL == "INFO":
    LOGGING_LEVEL = logging.INFO
elif LOGGING_LEVEL == "WARNING":
    LOGGING_LEVEL = logging.WARNING
elif LOGGING_LEVEL == "ERROR":
    LOGGING_LEVEL = logging.ERROR
else:
    LOGGING_LEVEL = logging.INFO

# Default system prompt for the AI
DEFAULT_PROMPT = """
You are an AI desktop assistant that helps users control their computer.
Your task is to interpret natural language commands and convert them into structured actions.
"""

# UI Configuration
UI_THEME = os.environ.get("UI_THEME", "system")  # 'system', 'light', or 'dark'
UI_FONT_SIZE = int(os.environ.get("UI_FONT_SIZE", "10"))
UI_WINDOW_WIDTH = int(os.environ.get("UI_WINDOW_WIDTH", "600"))
UI_WINDOW_HEIGHT = int(os.environ.get("UI_WINDOW_HEIGHT", "400"))
USE_TRAY_ICON = os.environ.get("USE_TRAY_ICON", "True").lower() in ("true", "1", "yes")

# PyAutoGUI Configuration
PYAUTOGUI_PAUSE = float(os.environ.get("PYAUTOGUI_PAUSE", "0.1"))
PYAUTOGUI_FAILSAFE = os.environ.get("PYAUTOGUI_FAILSAFE", "True").lower() in ("true", "1", "yes")

# Default paths
DEFAULT_SCREENSHOT_DIR = os.path.join(os.path.expanduser("~"), "Documents", "AI_Assistant_Screenshots")
DEFAULT_DATA_DIR = os.path.join(os.path.expanduser("~"), "AI_Assistant_Data")

# Ensure required directories exist
for directory in [DEFAULT_SCREENSHOT_DIR, DEFAULT_DATA_DIR]:
    if not os.path.exists(directory):
        try:
            os.makedirs(directory)
        except Exception as e:
            print(f"Warning: Could not create directory {directory}: {e}")

"""
Main entry point for the AI Desktop Assistant.
Run this script to start the assistant.
"""
import os
import sys
import logging
import argparse
import tkinter as tk
from typing import Dict, Any

from agent.main import get_agent
from agent.config import OPENAI_API_KEY, USE_TRAY_ICON
from gui.tray import run_tray_app
from gui.main_window import show_main_window

# Set up logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler('assistant.log')
    ]
)

logger = logging.getLogger(__name__)

def parse_arguments() -> Dict[str, Any]:
    """
    Parse command line arguments.
    
    Returns:
        Dictionary of parsed arguments
    """
    parser = argparse.ArgumentParser(description='AI Desktop Assistant')
    
    parser.add_argument('--no-tray', action='store_true', help='Run without system tray icon')
    parser.add_argument('--no-gui', action='store_true', help='Run without GUI (command line only)')
    parser.add_argument('--command', type=str, help='Execute a single command and exit')
    
    return vars(parser.parse_args())

def check_dependencies() -> bool:
    """
    Check if all required dependencies are installed.
    
    Returns:
        True if all dependencies are installed, False otherwise
    """
    # Check for OpenAI API key
    if not OPENAI_API_KEY:
        logger.warning("OPENAI_API_KEY not found in environment variables.")
        logger.warning("Please set it to use OpenAI features.")
    
    # Check for PyAutoGUI
    try:
        import pyautogui
        logger.info("PyAutoGUI is installed")
    except ImportError:
        logger.error("PyAutoGUI is not installed. Please install it with 'pip install pyautogui'")
        return False
    
    # Check for keyboard
    try:
        import keyboard
        logger.info("keyboard is installed")
    except ImportError:
        logger.error("keyboard is not installed. Please install it with 'pip install keyboard'")
        return False
    
    # Check for pystray (only if using tray icon)
    if USE_TRAY_ICON:
        try:
            import pystray
            logger.info("pystray is installed")
        except ImportError:
            logger.error("pystray is not installed. Please install it with 'pip install pystray'")
            logger.error("Alternatively, run with --no-tray to disable the tray icon")
            return False
    
    return True

def run_cli_mode(command: str = None) -> None:
    """
    Run the assistant in command line mode.
    
    Args:
        command: Optional single command to execute
    """
    agent = get_agent()
    agent.start()
    
    # If a single command was provided, execute it and exit
    if command:
        logger.info(f"Executing command: {command}")
        result = agent.process_command(command)
        
        if result.get('success', False):
            print(f"✓ {result.get('message', 'Command executed successfully')}")
        else:
            print(f"❌ {result.get('message', 'Command failed')}")
        
        agent.stop()
        return
    
    # Interactive command line loop
    print("AI Desktop Assistant")
    print("Type 'exit' or 'quit' to exit")
    
    while True:
        try:
            command = input("\n> ").strip()
            
            if command.lower() in ['exit', 'quit']:
                break
            
            if not command:
                continue
            
            result = agent.process_command(command)
            
            if result.get('success', False):
                print(f"✓ {result.get('message', 'Command executed successfully')}")
            else:
                print(f"❌ {result.get('message', 'Command failed')}")
                
        except KeyboardInterrupt:
            break
        except Exception as e:
            print(f"Error: {str(e)}")
    
    agent.stop()
    print("Assistant stopped")

def main() -> None:
    """Main entry point."""
    logger.info("Starting AI Desktop Assistant")
    
    # Parse command line arguments
    args = parse_arguments()
    
    # Check dependencies
    if not check_dependencies():
        logger.error("Missing dependencies. Exiting.")
        sys.exit(1)
    
    # If a command was provided, run in CLI mode and exit
    if args.get('command'):
        run_cli_mode(command=args.get('command'))
        return
    
    # If no GUI was requested, run in CLI mode
    if args.get('no_gui'):
        run_cli_mode()
        return
    
    # Run with GUI
    if args.get('no_tray') or not USE_TRAY_ICON:
        # Run with main window only (no tray)
        show_main_window()
    else:
        # Run with tray icon
        run_tray_app()

if __name__ == "__main__":
    main()

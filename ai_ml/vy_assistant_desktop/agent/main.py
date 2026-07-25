"""
Main entry point for the AI Desktop Assistant.
Handles the main loop for processing user commands.
"""
import os
import sys
import time
import logging
from typing import Optional, Dict, Any

from .interpreter import CommandInterpreter
from .command_router import CommandRouter
from .memory import Memory
from .config import LOGGING_LEVEL, DEFAULT_PROMPT

# Set up logging
logging.basicConfig(
    level=LOGGING_LEVEL,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler('assistant.log')
    ]
)

logger = logging.getLogger(__name__)

class AIDesktopAgent:
    """Main agent class that processes user commands and routes them to appropriate executors."""
    
    def __init__(self):
        """Initialize the agent components."""
        logger.info("Initializing AI Desktop Agent...")
        self.memory = Memory()
        self.interpreter = CommandInterpreter()
        self.command_router = CommandRouter(self.memory)
        self.last_command_time = time.time()
        self.running = False
        logger.info("AI Desktop Agent initialized successfully")

    def process_command(self, text_input: str) -> Dict[str, Any]:
        """
        Process a natural language command.
        
        Args:
            text_input: User's command in natural language
            
        Returns:
            Dictionary with execution results and status
        """
        logger.info(f"Processing command: {text_input}")
        
        try:
            # Store command in history
            self.memory.add_command_to_history(text_input)
            
            # Parse command using GPT
            command_data = self.interpreter.interpret_command(text_input)
            
            if not command_data:
                return {
                    "success": False,
                    "message": "Could not interpret the command. Please try again."
                }
            
            # Execute the interpreted command
            result = self.command_router.execute_command(command_data)
            self.last_command_time = time.time()
            
            return result
        
        except Exception as e:
            logger.error(f"Error processing command: {str(e)}", exc_info=True)
            return {
                "success": False,
                "message": f"Error processing command: {str(e)}"
            }
    
    def get_command_history(self, limit: int = 10) -> list:
        """Get recent command history."""
        return self.memory.get_command_history(limit)
    
    def start(self) -> None:
        """Start the agent."""
        self.running = True
        logger.info("AI Desktop Agent started")
    
    def stop(self) -> None:
        """Stop the agent."""
        self.running = False
        # Perform any cleanup here
        logger.info("AI Desktop Agent stopped")
    
    def is_running(self) -> bool:
        """Check if the agent is running."""
        return self.running

# Create a singleton instance
agent = AIDesktopAgent()

def get_agent() -> AIDesktopAgent:
    """Get the singleton agent instance."""
    return agent

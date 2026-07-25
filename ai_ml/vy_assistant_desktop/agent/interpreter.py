"""
Command Interpreter module.
Converts natural language commands into structured command objects.
"""
import json
import logging
from typing import Dict, Any, Optional, List, Union

from .openai_client import get_openai_client

logger = logging.getLogger(__name__)

class CommandInterpreter:
    """Interprets natural language commands using OpenAI's GPT model."""
    
    def __init__(self):
        """Initialize the command interpreter."""
        self.openai_client = get_openai_client()
    
    def interpret_command(self, text: str) -> Optional[Dict[str, Any]]:
        """
        Interpret a natural language command using GPT.
        
        Args:
            text: The natural language command from the user
            
        Returns:
            A structured command object or None if interpretation fails
        """
        logger.info(f"Interpreting command: {text}")
        
        # System prompt to instruct the GPT model
        system_prompt = """
        You are an AI desktop assistant that helps users control their Windows computer.
        Your task is to interpret natural language commands and convert them into structured actions.
        
        Parse the user's command and respond with a JSON object with these fields:
        - action_type: The primary action category (app, browser, system, text, mouse, keyboard)
        - command: The specific command to execute
        - parameters: A dictionary of parameters needed for the command
        - description: A brief description of what this command will do
        - confidence: A score from 0-1 representing how confident you are in this interpretation
        
        Examples of valid commands and their interpretations:
        
        1. "Open Chrome"
        {
            "action_type": "app",
            "command": "open_app",
            "parameters": {"app_name": "chrome"},
            "description": "Opening Google Chrome browser",
            "confidence": 0.98
        }
        
        2. "Search for Python tutorials on Google"
        {
            "action_type": "browser",
            "command": "search_web",
            "parameters": {"search_term": "Python tutorials", "browser": "google"},
            "description": "Searching for Python tutorials on Google",
            "confidence": 0.95
        }
        
        3. "Type Hello World"
        {
            "action_type": "text",
            "command": "type_text",
            "parameters": {"text": "Hello World"},
            "description": "Typing 'Hello World'",
            "confidence": 0.99
        }
        
        4. "Click on the Start menu"
        {
            "action_type": "mouse",
            "command": "click",
            "parameters": {"target": "Start menu", "location": "bottom_left"},
            "description": "Clicking on the Windows Start menu",
            "confidence": 0.9
        }
        
        5. "Take a screenshot"
        {
            "action_type": "system",
            "command": "screenshot",
            "parameters": {},
            "description": "Taking a screenshot of the current screen",
            "confidence": 0.97
        }
        
        If you can't confidently interpret the command, set a lower confidence value and guess the most likely intent.
        """
        
        try:
            # Call OpenAI API to interpret the command
            # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
            # do not change this unless explicitly requested by the user
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": text}
                ],
                response_format={"type": "json_object"},
                temperature=0.2,  # Lower temperature for more deterministic outputs
                max_tokens=500
            )
            
            # Parse the response
            result = json.loads(response.choices[0].message.content)
            logger.debug(f"Interpreted command: {result}")
            
            # Validate the result
            if self._validate_command(result):
                return result
            else:
                logger.warning(f"Invalid command structure: {result}")
                return None
                
        except Exception as e:
            logger.error(f"Error interpreting command: {str(e)}", exc_info=True)
            return None
    
    def _validate_command(self, command: Dict[str, Any]) -> bool:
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
        valid_action_types = ['app', 'browser', 'system', 'text', 'mouse', 'keyboard']
        if command['action_type'] not in valid_action_types:
            return False
        
        # Ensure parameters is a dictionary
        if not isinstance(command['parameters'], dict):
            return False
        
        return True

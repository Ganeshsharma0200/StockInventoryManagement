"""
Command router module.
Routes commands to the appropriate executors based on the action type.
"""
import logging
from typing import Dict, Any, Optional

from .executors.system import SystemExecutor
from .executors.browser import BrowserExecutor
from .executors.input import InputExecutor
from .executors.mouse import MouseExecutor
from .memory import Memory

logger = logging.getLogger(__name__)

class CommandRouter:
    """Routes commands to the appropriate executors based on action type."""
    
    def __init__(self, memory: Memory):
        """
        Initialize the command router with executors.
        
        Args:
            memory: Memory instance for context and history
        """
        self.memory = memory
        self.executors = {
            'system': SystemExecutor(memory),
            'app': SystemExecutor(memory),  # App commands go to SystemExecutor
            'browser': BrowserExecutor(memory),
            'text': InputExecutor(memory),
            'keyboard': InputExecutor(memory),
            'mouse': MouseExecutor(memory)
        }
    
    def execute_command(self, command_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Execute a command by routing it to the appropriate executor.
        
        Args:
            command_data: Structured command data from the interpreter
            
        Returns:
            Dictionary with execution results and status
        """
        action_type = command_data.get('action_type')
        command = command_data.get('command')
        parameters = command_data.get('parameters', {})
        
        logger.info(f"Routing command: {command} (Type: {action_type})")
        
        # Check if we have an executor for this action type
        if action_type not in self.executors:
            return {
                'success': False,
                'message': f"Unknown action type: {action_type}"
            }
        
        # Get the appropriate executor
        executor = self.executors[action_type]
        
        # Check if the executor supports this command
        if not hasattr(executor, command):
            return {
                'success': False,
                'message': f"Command '{command}' not supported for action type '{action_type}'"
            }
        
        try:
            # Execute the command
            command_method = getattr(executor, command)
            result = command_method(**parameters)
            
            # Add to executed commands history
            self.memory.add_executed_command(command_data, result)
            
            return {
                'success': True,
                'action_type': action_type,
                'command': command,
                'result': result,
                'message': f"Successfully executed: {command_data['description']}"
            }
        
        except Exception as e:
            logger.error(f"Error executing command: {str(e)}", exc_info=True)
            return {
                'success': False,
                'action_type': action_type,
                'command': command,
                'message': f"Error executing command: {str(e)}"
            }
    
    def get_available_commands(self) -> Dict[str, list]:
        """
        Get a dictionary of all available commands grouped by action type.
        
        Returns:
            Dictionary with action types as keys and lists of available commands as values
        """
        available_commands = {}
        
        for action_type, executor in self.executors.items():
            # Get all public methods that don't start with _ (excludes internal methods)
            commands = [method for method in dir(executor) 
                       if callable(getattr(executor, method)) and not method.startswith('_')]
            available_commands[action_type] = commands
        
        return available_commands

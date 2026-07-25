"""
Command tests module.
Tests for the command interpretation and execution functionality.
"""
import unittest
import json
from unittest.mock import MagicMock, patch

from agent.interpreter import CommandInterpreter
from agent.command_router import CommandRouter
from agent.memory import Memory


class TestCommandInterpreter(unittest.TestCase):
    """Tests for the CommandInterpreter class."""
    
    @patch('agent.interpreter.get_openai_client')
    def test_interpret_command(self, mock_get_openai_client):
        """Test interpreting a command."""
        # Mock OpenAI response
        mock_client = MagicMock()
        mock_get_openai_client.return_value = mock_client
        
        mock_response = MagicMock()
        mock_response.choices = [MagicMock()]
        mock_response.choices[0].message.content = json.dumps({
            "action_type": "app",
            "command": "open_app",
            "parameters": {"app_name": "chrome"},
            "description": "Opening Google Chrome browser",
            "confidence": 0.98
        })
        mock_client.chat.completions.create.return_value = mock_response
        
        # Create interpreter and call method
        interpreter = CommandInterpreter()
        result = interpreter.interpret_command("Open Chrome")
        
        # Verify result
        self.assertEqual(result["action_type"], "app")
        self.assertEqual(result["command"], "open_app")
        self.assertEqual(result["parameters"]["app_name"], "chrome")
        self.assertEqual(result["description"], "Opening Google Chrome browser")
        
        # Verify call to OpenAI
        mock_client.chat.completions.create.assert_called_once()
        args, kwargs = mock_client.chat.completions.create.call_args
        self.assertEqual(kwargs["model"], "gpt-4o")
        self.assertEqual(len(kwargs["messages"]), 2)
        self.assertEqual(kwargs["messages"][1]["content"], "Open Chrome")
    
    @patch('agent.interpreter.get_openai_client')
    def test_interpret_invalid_command(self, mock_get_openai_client):
        """Test interpreting an invalid command."""
        # Mock OpenAI response
        mock_client = MagicMock()
        mock_get_openai_client.return_value = mock_client
        
        mock_response = MagicMock()
        mock_response.choices = [MagicMock()]
        mock_response.choices[0].message.content = json.dumps({
            "action_type": "invalid_type",  # Invalid action type
            "command": "open_app",
            "parameters": {"app_name": "chrome"},
            "description": "Opening Google Chrome browser"
        })
        mock_client.chat.completions.create.return_value = mock_response
        
        # Create interpreter and call method
        interpreter = CommandInterpreter()
        result = interpreter.interpret_command("Open Chrome")
        
        # Verify result is None for invalid action type
        self.assertIsNone(result)


class TestCommandRouter(unittest.TestCase):
    """Tests for the CommandRouter class."""
    
    def setUp(self):
        """Set up test fixtures."""
        self.memory = Memory()
        self.router = CommandRouter(self.memory)
    
    def test_route_to_system_executor(self):
        """Test routing to system executor."""
        # Mock the system executor
        mock_executor = MagicMock()
        mock_executor.open_app.return_value = {"status": "success", "app": "chrome"}
        self.router.executors['app'] = mock_executor
        
        # Create command data
        command_data = {
            "action_type": "app",
            "command": "open_app",
            "parameters": {"app_name": "chrome"},
            "description": "Opening Google Chrome browser"
        }
        
        # Execute command
        result = self.router.execute_command(command_data)
        
        # Verify result
        self.assertTrue(result["success"])
        self.assertEqual(result["action_type"], "app")
        self.assertEqual(result["command"], "open_app")
        
        # Verify call to executor
        mock_executor.open_app.assert_called_once_with(app_name="chrome")
    
    def test_invalid_action_type(self):
        """Test with invalid action type."""
        # Create command data with invalid action type
        command_data = {
            "action_type": "invalid_type",
            "command": "open_app",
            "parameters": {"app_name": "chrome"},
            "description": "Opening Google Chrome browser"
        }
        
        # Execute command
        result = self.router.execute_command(command_data)
        
        # Verify result
        self.assertFalse(result["success"])
        self.assertIn("Unknown action type", result["message"])
    
    def test_invalid_command(self):
        """Test with invalid command."""
        # Create command data with invalid command
        command_data = {
            "action_type": "app",
            "command": "invalid_command",
            "parameters": {},
            "description": "Invalid command"
        }
        
        # Execute command
        result = self.router.execute_command(command_data)
        
        # Verify result
        self.assertFalse(result["success"])
        self.assertIn("not supported", result["message"])


if __name__ == '__main__':
    unittest.main()

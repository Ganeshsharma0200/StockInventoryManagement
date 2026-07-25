"""
Replit-compatible version of the AI Desktop Assistant.
This version avoids dependencies that require a display.
"""
import os
import sys
import logging
import json
from typing import Dict, Any, Optional, List

from openai import OpenAI

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler('assistant.log')
    ]
)

logger = logging.getLogger(__name__)

# Get OpenAI API key from environment
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY")
if not OPENAI_API_KEY:
    logger.warning("OPENAI_API_KEY not found in environment variables.")
    logger.warning("Please set it to use OpenAI features.")


class CommandInterpreter:
    """Interprets natural language commands using OpenAI's GPT model."""
    
    def __init__(self):
        """Initialize the command interpreter."""
        self.openai_client = OpenAI(api_key=OPENAI_API_KEY)
    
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
        You are an AI assistant that helps users by interpreting their commands.
        Your task is to interpret natural language commands and convert them into structured actions.
        
        Parse the user's command and respond with a JSON object with these fields:
        - action_type: The primary action category (virtual_action, web_search, info)
        - command: The specific command to execute
        - parameters: A dictionary of parameters needed for the command
        - description: A brief description of what this command will do
        - confidence: A score from 0-1 representing how confident you are in this interpretation
        
        Examples of valid commands and their interpretations:
        
        1. "Tell me about Python programming"
        {
            "action_type": "info",
            "command": "provide_information",
            "parameters": {"topic": "Python programming"},
            "description": "Providing information about Python programming",
            "confidence": 0.98
        }
        
        2. "Search for Python tutorials"
        {
            "action_type": "web_search",
            "command": "search",
            "parameters": {"query": "Python tutorials"},
            "description": "Searching for Python tutorials",
            "confidence": 0.95
        }
        
        3. "What's the weather in New York?"
        {
            "action_type": "virtual_action",
            "command": "get_weather",
            "parameters": {"location": "New York"},
            "description": "Getting weather information for New York",
            "confidence": 0.9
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
        valid_action_types = ['virtual_action', 'web_search', 'info']
        if command['action_type'] not in valid_action_types:
            return False
        
        # Ensure parameters is a dictionary
        if not isinstance(command['parameters'], dict):
            return False
        
        return True


class ResponseGenerator:
    """Generates responses to interpreted commands."""
    
    def __init__(self):
        """Initialize the response generator."""
        self.openai_client = OpenAI(api_key=OPENAI_API_KEY)
    
    def generate_response(self, command_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Generate a response to a command.
        
        Args:
            command_data: The interpreted command data
            
        Returns:
            A response dictionary
        """
        action_type = command_data.get('action_type')
        command = command_data.get('command')
        parameters = command_data.get('parameters', {})
        
        logger.info(f"Generating response for: {command} (Type: {action_type})")
        
        try:
            if action_type == 'info':
                return self._provide_information(parameters)
            elif action_type == 'web_search':
                return self._simulate_web_search(parameters)
            elif action_type == 'virtual_action':
                return self._handle_virtual_action(command, parameters)
            else:
                return {
                    'success': False,
                    'message': f"Unknown action type: {action_type}"
                }
        except Exception as e:
            logger.error(f"Error generating response: {str(e)}", exc_info=True)
            return {
                'success': False,
                'message': f"Error generating response: {str(e)}"
            }
    
    def _provide_information(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Provide information on a topic.
        
        Args:
            parameters: Dictionary with 'topic' key
            
        Returns:
            Response dictionary
        """
        topic = parameters.get('topic', '')
        
        if not topic:
            return {
                'success': False,
                'message': "No topic specified for information"
            }
        
        # Use OpenAI to generate information
        system_prompt = f"Provide concise, accurate information about: {topic}"
        
        try:
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"Tell me about {topic}"}
                ],
                temperature=0.3,
                max_tokens=500
            )
            
            information = response.choices[0].message.content
            
            return {
                'success': True,
                'message': "Information retrieved successfully",
                'information': information,
                'topic': topic
            }
            
        except Exception as e:
            logger.error(f"Error retrieving information: {str(e)}", exc_info=True)
            return {
                'success': False,
                'message': f"Error retrieving information: {str(e)}"
            }
    
    def _simulate_web_search(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Simulate a web search.
        
        Args:
            parameters: Dictionary with 'query' key
            
        Returns:
            Response dictionary
        """
        query = parameters.get('query', '')
        
        if not query:
            return {
                'success': False,
                'message': "No query specified for web search"
            }
        
        # Use OpenAI to generate simulated search results
        system_prompt = """
        You are an AI assistant simulating web search results.
        Provide a brief list of 3-5 search results for the given query.
        Each result should include a title, URL, and short description.
        Make the results realistic and varied, as if they came from a real search engine.
        """
        
        try:
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"Search results for: {query}"}
                ],
                temperature=0.4,
                max_tokens=500
            )
            
            search_results = response.choices[0].message.content
            
            return {
                'success': True,
                'message': "Web search simulated successfully",
                'search_results': search_results,
                'query': query
            }
            
        except Exception as e:
            logger.error(f"Error simulating web search: {str(e)}", exc_info=True)
            return {
                'success': False,
                'message': f"Error simulating web search: {str(e)}"
            }
    
    def _handle_virtual_action(self, command: Any, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Handle a virtual action command.
        
        Args:
            command: The specific command to execute
            parameters: Dictionary of parameters for the command
            
        Returns:
            Response dictionary
        """
        # If command is None or not a string, return an error
        if command is None or not isinstance(command, str):
            return {
                'success': False,
                'message': "Invalid or missing command"
            }
            
        # Handle different virtual action commands
        if command == 'get_weather':
            return self._get_weather(parameters)
        elif command == 'set_reminder':
            return self._set_reminder(parameters)
        elif command == 'calculate':
            return self._calculate(parameters)
        else:
            return {
                'success': False,
                'message': f"Unknown virtual action command: {command}"
            }
    
    def _get_weather(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Get weather information.
        
        Args:
            parameters: Dictionary with 'location' key
            
        Returns:
            Response dictionary
        """
        location = parameters.get('location', '')
        
        if not location:
            return {
                'success': False,
                'message': "No location specified for weather"
            }
        
        # Simulate weather information using OpenAI
        system_prompt = f"""
        You are an AI assistant providing simulated weather information.
        Provide realistic current weather for {location}, including:
        - Temperature (in both Celsius and Fahrenheit)
        - Weather conditions (sunny, cloudy, rainy, etc.)
        - Humidity percentage
        - Wind speed and direction
        Make it realistic for the current season and typical climate of that location.
        """
        
        try:
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"What's the weather in {location}?"}
                ],
                temperature=0.3,
                max_tokens=200
            )
            
            weather_info = response.choices[0].message.content
            
            return {
                'success': True,
                'message': "Weather information retrieved",
                'weather_info': weather_info,
                'location': location
            }
            
        except Exception as e:
            logger.error(f"Error getting weather: {str(e)}", exc_info=True)
            return {
                'success': False,
                'message': f"Error getting weather: {str(e)}"
            }
    
    def _set_reminder(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Set a virtual reminder.
        
        Args:
            parameters: Dictionary with 'time' and 'message' keys
            
        Returns:
            Response dictionary
        """
        time = parameters.get('time', '')
        message = parameters.get('message', '')
        
        if not time or not message:
            return {
                'success': False,
                'message': "Both time and message are required for setting a reminder"
            }
        
        # In a real application, this would interact with a reminder system
        # Here we just acknowledge the request
        
        return {
            'success': True,
            'message': "Reminder set successfully (simulated)",
            'reminder_time': time,
            'reminder_message': message
        }
    
    def _calculate(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Perform a calculation.
        
        Args:
            parameters: Dictionary with 'expression' key
            
        Returns:
            Response dictionary
        """
        expression = parameters.get('expression', '')
        
        if not expression:
            return {
                'success': False,
                'message': "No expression specified for calculation"
            }
        
        try:
            # Use OpenAI to handle the calculation
            # This is safer than using eval() directly
            system_prompt = """
            You are a calculator. Calculate the result of the given expression.
            Respond with ONLY the numerical result, nothing else.
            If the expression is invalid or cannot be calculated, respond with "Error".
            """
            
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"Calculate: {expression}"}
                ],
                temperature=0.0,
                max_tokens=50
            )
            
            message_content = response.choices[0].message.content
            if message_content is None:
                result = "Error"
            else:
                result = message_content.strip()
            
            # Check if the result is an error
            if result.lower() == "error":
                return {
                    'success': False,
                    'message': "Invalid calculation expression",
                    'expression': expression
                }
            
            return {
                'success': True,
                'message': "Calculation performed successfully",
                'expression': expression,
                'result': result
            }
            
        except Exception as e:
            logger.error(f"Error performing calculation: {str(e)}", exc_info=True)
            return {
                'success': False,
                'message': f"Error performing calculation: {str(e)}"
            }


class ReplitAgent:
    """Main agent class for Replit environment."""
    
    def __init__(self):
        """Initialize the agent components."""
        logger.info("Initializing Replit Agent...")
        self.interpreter = CommandInterpreter()
        self.response_generator = ResponseGenerator()
        self.running = False
        self.command_history = []
        logger.info("Replit Agent initialized successfully")
    
    def process_command(self, text_input: str) -> Dict[str, Any]:
        """
        Process a natural language command.
        
        Args:
            text_input: User's command in natural language
            
        Returns:
            Dictionary with results and status
        """
        logger.info(f"Processing command: {text_input}")
        
        try:
            # Store command in history
            self.command_history.append({
                "timestamp": "now",
                "command": text_input
            })
            
            # Parse command using GPT
            command_data = self.interpreter.interpret_command(text_input)
            
            if not command_data:
                return {
                    "success": False,
                    "message": "Could not interpret the command. Please try again."
                }
            
            # Generate response to the interpreted command
            result = self.response_generator.generate_response(command_data)
            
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
        """Start the agent."""
        self.running = True
        logger.info("Replit Agent started")
    
    def stop(self) -> None:
        """Stop the agent."""
        self.running = False
        logger.info("Replit Agent stopped")
    
    def is_running(self) -> bool:
        """Check if the agent is running."""
        return self.running


# Create a singleton instance
agent = ReplitAgent()

def get_agent() -> ReplitAgent:
    """Get the singleton agent instance."""
    return agent


def run_interactive_mode() -> None:
    """Run the agent in interactive mode."""
    agent.start()
    
    print("AI Assistant (Replit Version)")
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
                print(f"\n✓ {result.get('message', 'Command executed successfully')}")
                
                # Display additional information based on command type
                command_data = result.get('command_data', {})
                action_type = command_data.get('action_type')
                
                if action_type == 'info' and 'information' in result:
                    print("\nInformation:")
                    print(result['information'])
                
                elif action_type == 'web_search' and 'search_results' in result:
                    print("\nSearch Results:")
                    print(result['search_results'])
                
                elif action_type == 'virtual_action':
                    specific_command = command_data.get('command')
                    
                    if specific_command == 'get_weather' and 'weather_info' in result:
                        print("\nWeather:")
                        print(result['weather_info'])
                    
                    elif specific_command == 'calculate' and 'result' in result:
                        print(f"\nResult: {result['result']}")
            else:
                print(f"\n❌ {result.get('message', 'Command failed')}")
                
        except KeyboardInterrupt:
            break
        except Exception as e:
            print(f"Error: {str(e)}")
    
    agent.stop()
    print("Assistant stopped")


if __name__ == "__main__":
    # Check if we have an API key
    if not OPENAI_API_KEY:
        print("Error: OPENAI_API_KEY not found in environment variables.")
        print("Please set it to use this application.")
        sys.exit(1)
    
    # Run in interactive mode
    run_interactive_mode()
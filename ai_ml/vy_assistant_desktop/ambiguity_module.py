"""
Ambiguity detection module for AI Desktop Assistant.
Detects ambiguous commands and asks clarifying questions.
"""
import logging
import json
from typing import Dict, Any, Optional, List, Union, Tuple
from openai import OpenAI

# Set up logging
logging.basicConfig(level=logging.INFO, 
                   format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class AmbiguityModule:
    """Module for detecting ambiguity in commands and asking clarifying questions."""
    
    def __init__(self, api_key: str, memory_module):
        """
        Initialize the ambiguity module.
        
        Args:
            api_key: OpenAI API key
            memory_module: Memory module instance
        """
        self.openai_client = OpenAI(api_key=api_key)
        self.memory_module = memory_module
        
        # Load ambiguity threshold from memory or use default
        # Higher threshold = more likely to ask clarifying questions
        self.ambiguity_threshold = memory_module.get_preference("ambiguity_threshold", 0.5)
        
        # Recent clarification questions and user responses
        self.clarification_history = []
        
        logger.info(f"Ambiguity module initialized with threshold {self.ambiguity_threshold}")
    
    def check_ambiguity(self, command: str) -> Dict[str, Any]:
        """
        Check if a command is ambiguous and requires clarification.
        
        Args:
            command: User command
            
        Returns:
            Dictionary with ambiguity check results
        """
        logger.info(f"Checking ambiguity for: {command[:50]}..." if len(command) > 50 else f"Checking ambiguity for: {command}")
        
        try:
            # Use OpenAI to check for ambiguity
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=[
                    {
                        "role": "system", 
                        "content": f"""
                        You are an ambiguity detection expert. Analyze the provided command and determine if it's ambiguous, 
                        vague, or needs clarification before it can be executed accurately.
                        
                        Return a JSON object with the following fields:
                        1. "is_ambiguous": Boolean value (true/false) indicating whether the command is ambiguous
                        2. "ambiguity_score": A score from 0.0 to 1.0 indicating the degree of ambiguity (0 = perfectly clear, 1 = completely ambiguous)
                        3. "ambiguity_type": If ambiguous, the type of ambiguity (e.g., "missing_parameter", "multiple_interpretations", "vague_reference", etc.)
                        4. "potential_interpretations": An array of possible ways to interpret the command (limit to 2-3 most likely)
                        5. "clarification_question": A question to ask the user to clarify the command
                        6. "clarification_options": An array of 2-4 possible responses the user might give to clarify
                        
                        If the command is completely clear and specific, set is_ambiguous to false and ambiguity_score to a low value.
                        """
                    },
                    {"role": "user", "content": f"Analyze this command for ambiguity: {command}"}
                ],
                response_format={"type": "json_object"},
                temperature=0.2,
                max_tokens=800
            )
            
            content = response.choices[0].message.content
            
            if not content:
                return {
                    "success": False,
                    "message": "Failed to analyze command ambiguity - empty response"
                }
            
            try:
                ambiguity_data = json.loads(content)
                
                # Decide if we should ask for clarification based on ambiguity score and threshold
                should_clarify = (
                    ambiguity_data.get("is_ambiguous", False) and
                    ambiguity_data.get("ambiguity_score", 0) >= self.ambiguity_threshold
                )
                
                return {
                    "success": True,
                    "is_ambiguous": ambiguity_data.get("is_ambiguous", False),
                    "ambiguity_score": ambiguity_data.get("ambiguity_score", 0),
                    "ambiguity_type": ambiguity_data.get("ambiguity_type"),
                    "potential_interpretations": ambiguity_data.get("potential_interpretations", []),
                    "clarification_question": ambiguity_data.get("clarification_question"),
                    "clarification_options": ambiguity_data.get("clarification_options", []),
                    "should_clarify": should_clarify
                }
            
            except json.JSONDecodeError as e:
                logger.error(f"Error parsing ambiguity response JSON: {str(e)}")
                return {
                    "success": False,
                    "message": f"Error parsing ambiguity response: {str(e)}",
                    "raw_response": content
                }
        
        except Exception as e:
            logger.error(f"Error checking ambiguity: {str(e)}")
            return {
                "success": False,
                "message": f"Error checking ambiguity: {str(e)}"
            }
    
    def generate_clarification_question(self, ambiguity_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Generate a clarification question based on ambiguity data.
        
        Args:
            ambiguity_data: Data from check_ambiguity
            
        Returns:
            Dictionary with clarification question
        """
        if not ambiguity_data.get("is_ambiguous", False):
            return {
                "success": False,
                "message": "Command is not ambiguous, no clarification needed"
            }
        
        # If ambiguity data already has a clarification question, use it
        if "clarification_question" in ambiguity_data and ambiguity_data["clarification_question"]:
            clarification_id = f"clarification_{len(self.clarification_history) + 1}"
            
            # Store this clarification in history
            clarification_entry = {
                "id": clarification_id,
                "question": ambiguity_data["clarification_question"],
                "options": ambiguity_data.get("clarification_options", []),
                "ambiguity_data": ambiguity_data,
                "response": None  # Will be filled when user responds
            }
            
            self.clarification_history.append(clarification_entry)
            
            return {
                "success": True,
                "clarification_id": clarification_id,
                "question": ambiguity_data["clarification_question"],
                "options": ambiguity_data.get("clarification_options", []),
                "potential_interpretations": ambiguity_data.get("potential_interpretations", [])
            }
        
        # Otherwise, generate a clarification question based on ambiguity type
        ambiguity_type = ambiguity_data.get("ambiguity_type", "unknown")
        potential_interpretations = ambiguity_data.get("potential_interpretations", [])
        
        if ambiguity_type == "missing_parameter":
            question = "Could you provide more details? I'm missing some information to complete this task."
        elif ambiguity_type == "multiple_interpretations":
            question = "I'm not sure which of these you mean:"
            for i, interp in enumerate(potential_interpretations[:3], 1):
                question += f"\n{i}. {interp}"
            question += "\nCould you clarify?"
        elif ambiguity_type == "vague_reference":
            question = "There are a few ways I could interpret this. Could you be more specific about what you'd like me to do?"
        else:
            question = "I'm not completely sure what you're asking for. Could you provide more details or rephrase your request?"
        
        clarification_id = f"clarification_{len(self.clarification_history) + 1}"
        
        # Store this clarification in history
        clarification_entry = {
            "id": clarification_id,
            "question": question,
            "options": [],
            "ambiguity_data": ambiguity_data,
            "response": None  # Will be filled when user responds
        }
        
        self.clarification_history.append(clarification_entry)
        
        return {
            "success": True,
            "clarification_id": clarification_id,
            "question": question,
            "potential_interpretations": potential_interpretations
        }
    
    def process_clarification_response(self, clarification_id: str, response: str) -> Dict[str, Any]:
        """
        Process a user's response to a clarification question.
        
        Args:
            clarification_id: ID of the clarification
            response: User's response to the clarification
            
        Returns:
            Dictionary with resolved command if possible
        """
        # Find the clarification entry
        clarification_entry = next(
            (entry for entry in self.clarification_history if entry["id"] == clarification_id),
            None
        )
        
        if not clarification_entry:
            return {
                "success": False,
                "message": f"Clarification ID not found: {clarification_id}"
            }
        
        # Update the clarification entry with the response
        clarification_entry["response"] = response
        
        # Get the original ambiguity data
        ambiguity_data = clarification_entry.get("ambiguity_data", {})
        potential_interpretations = ambiguity_data.get("potential_interpretations", [])
        
        try:
            # Use OpenAI to resolve the ambiguity based on the user's response
            prompt = f"""
            Original ambiguous command: {clarification_entry.get('original_command', 'Unknown command')}
            
            Ambiguity type: {ambiguity_data.get('ambiguity_type', 'Unknown')}
            
            Clarification question asked: {clarification_entry['question']}
            
            User's response to clarification: {response}
            
            Potential interpretations identified:
            {json.dumps(potential_interpretations, indent=2)}
            
            Based on the user's response to the clarification question, resolve the ambiguity and provide the most likely interpretation of what the user wants to do.
            
            Return a JSON object with the following fields:
            1. "resolved": Boolean indicating whether the ambiguity was successfully resolved
            2. "resolved_command": The clear, unambiguous command that should be executed
            3. "confidence": A score from 0.0 to 1.0 indicating confidence in the resolution
            4. "explanation": Brief explanation of how the ambiguity was resolved
            """
            
            openai_response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=[
                    {"role": "system", "content": "You are an AI clarification expert."},
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"},
                temperature=0.2,
                max_tokens=500
            )
            
            content = openai_response.choices[0].message.content
            
            if not content:
                return {
                    "success": False,
                    "message": "Failed to resolve ambiguity - empty response"
                }
            
            resolution_data = json.loads(content)
            
            # Save the resolution data in memory for future reference
            clarification_entry["resolution_data"] = resolution_data
            
            if resolution_data.get("resolved", False):
                return {
                    "success": True,
                    "ambiguity_resolved": True,
                    "resolved_command": resolution_data.get("resolved_command"),
                    "confidence": resolution_data.get("confidence", 0.0),
                    "explanation": resolution_data.get("explanation", "Ambiguity resolved based on clarification"),
                    "original_clarification_id": clarification_id
                }
            else:
                return {
                    "success": True,
                    "ambiguity_resolved": False,
                    "message": "Could not resolve ambiguity based on response",
                    "explanation": resolution_data.get("explanation", "Unable to determine clear intent"),
                    "original_clarification_id": clarification_id
                }
        
        except Exception as e:
            logger.error(f"Error processing clarification response: {str(e)}")
            return {
                "success": False,
                "message": f"Error processing clarification response: {str(e)}"
            }
    
    def set_ambiguity_threshold(self, threshold: float) -> Dict[str, Any]:
        """
        Set the ambiguity threshold.
        
        Args:
            threshold: New threshold value (0.0 to 1.0)
            
        Returns:
            Dictionary with result
        """
        # Validate threshold
        if not isinstance(threshold, (int, float)) or threshold < 0 or threshold > 1:
            return {
                "success": False,
                "message": "Invalid threshold value. Must be between 0.0 and 1.0."
            }
        
        # Set the threshold
        self.ambiguity_threshold = float(threshold)
        
        # Save to memory
        self.memory_module.set_preference("ambiguity_threshold", self.ambiguity_threshold)
        
        logger.info(f"Ambiguity threshold set to {self.ambiguity_threshold}")
        
        return {
            "success": True,
            "message": f"Ambiguity threshold set to {self.ambiguity_threshold}",
            "threshold": self.ambiguity_threshold
        }
    
    def get_ambiguity_threshold(self) -> Dict[str, Any]:
        """
        Get the current ambiguity threshold.
        
        Returns:
            Dictionary with threshold
        """
        return {
            "success": True,
            "threshold": self.ambiguity_threshold
        }
    
    def get_clarification_history(self, limit: Optional[int] = None) -> Dict[str, Any]:
        """
        Get the clarification history.
        
        Args:
            limit: Optional limit on number of history items
            
        Returns:
            Dictionary with clarification history
        """
        history = self.clarification_history
        
        if limit is not None:
            history = history[-limit:]
        
        return {
            "success": True,
            "history": history,
            "count": len(history)
        }
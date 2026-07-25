"""
Feedback learning module for AI Desktop Assistant.
Adapts behavior based on user feedback and corrections.
"""
import logging
import json
import time
from typing import Dict, Any, List, Optional, Tuple, Set
from openai import OpenAI

# Set up logging
logging.basicConfig(level=logging.INFO, 
                   format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class FeedbackLearningModule:
    """Module for learning from user feedback and adapting behavior."""
    
    def __init__(self, api_key: str, memory_module):
        """
        Initialize the feedback learning module.
        
        Args:
            api_key: OpenAI API key
            memory_module: Memory module instance
        """
        self.openai_client = OpenAI(api_key=api_key)
        self.memory_module = memory_module
        
        # Load feedback data from memory
        self.feedback_records = memory_module.get_user_data("feedback_records", [])
        self.command_corrections = memory_module.get_user_data("command_corrections", {})
        self.system_prompt_additions = memory_module.get_user_data("system_prompt_additions", [])
        
        # Load feedback settings
        self.learning_enabled = memory_module.get_preference("feedback_learning_enabled", True)
        self.min_correction_threshold = memory_module.get_preference("min_correction_threshold", 2)
        
        logger.info("Feedback learning module initialized")
        logger.info(f"Learning enabled: {self.learning_enabled}")
        logger.info(f"Feedback records: {len(self.feedback_records)}")
        logger.info(f"Command corrections: {len(self.command_corrections)}")
    
    def record_feedback(self, command: str, execution_result: Dict[str, Any], 
                       feedback_type: str, feedback_text: str) -> Dict[str, Any]:
        """
        Record user feedback about a command execution.
        
        Args:
            command: The original command
            execution_result: Result of command execution
            feedback_type: Type of feedback ('positive', 'negative', 'correction')
            feedback_text: Feedback text from the user
            
        Returns:
            Dictionary with result
        """
        if not self.learning_enabled:
            return {
                "success": True,
                "message": "Feedback recorded (learning disabled)",
                "feedback_stored": False
            }
        
        # Create feedback record
        feedback_record = {
            "timestamp": time.time(),
            "command": command,
            "command_result": {
                "success": execution_result.get("success", False),
                "message": execution_result.get("message", "")
            },
            "feedback_type": feedback_type,
            "feedback_text": feedback_text
        }
        
        # Add to feedback records
        self.feedback_records.append(feedback_record)
        
        # Trim feedback records if too many
        max_records = 1000
        if len(self.feedback_records) > max_records:
            self.feedback_records = self.feedback_records[-max_records:]
        
        # Save to memory
        self.memory_module.set_user_data("feedback_records", self.feedback_records)
        
        # If this is a correction, process it for learning
        if feedback_type == "correction":
            self._process_correction(command, feedback_text)
        
        logger.info(f"Recorded {feedback_type} feedback for command: {command[:50]}..." 
                  if len(command) > 50 else f"Recorded {feedback_type} feedback for command: {command}")
        
        return {
            "success": True,
            "message": "Feedback recorded and processed",
            "feedback_stored": True
        }
    
    def _process_correction(self, original_command: str, correction: str) -> None:
        """
        Process a correction for learning.
        
        Args:
            original_command: Original incorrect command
            correction: Corrected command from user
        """
        # Create a normalized version of the original command (lowercase, strip spaces)
        normalized_command = original_command.lower().strip()
        
        # Check if we already have corrections for this command
        if normalized_command in self.command_corrections:
            # Increment the count for this correction if it exists
            correction_exists = False
            for corr in self.command_corrections[normalized_command]:
                if corr["correction"].lower().strip() == correction.lower().strip():
                    corr["count"] += 1
                    correction_exists = True
                    break
            
            # Add new correction if it doesn't exist
            if not correction_exists:
                self.command_corrections[normalized_command].append({
                    "correction": correction,
                    "count": 1,
                    "last_used": time.time()
                })
        else:
            # Create new entry for this command
            self.command_corrections[normalized_command] = [{
                "correction": correction,
                "count": 1,
                "last_used": time.time()
            }]
        
        # Save to memory
        self.memory_module.set_user_data("command_corrections", self.command_corrections)
        
        # Check if we should update the system prompt
        self._update_system_prompt_if_needed(normalized_command)
        
        logger.debug(f"Processed correction for command: {normalized_command}")
    
    def _update_system_prompt_if_needed(self, command: str) -> None:
        """
        Update system prompt if a correction threshold is reached.
        
        Args:
            command: Command that was corrected
        """
        # Skip if command not in corrections (shouldn't happen)
        if command not in self.command_corrections:
            return
        
        # Find the correction with the highest count
        corrections = self.command_corrections[command]
        corrections.sort(key=lambda x: x["count"], reverse=True)
        
        # If the highest count meets threshold, add to system prompt
        if corrections[0]["count"] >= self.min_correction_threshold:
            # Check if we already have a prompt addition for this command
            for i, addition in enumerate(self.system_prompt_additions):
                if addition["command"] == command:
                    # Update existing addition
                    self.system_prompt_additions[i] = {
                        "command": command,
                        "correction": corrections[0]["correction"],
                        "count": corrections[0]["count"],
                        "added_at": time.time()
                    }
                    break
            else:
                # Add new prompt addition
                self.system_prompt_additions.append({
                    "command": command,
                    "correction": corrections[0]["correction"],
                    "count": corrections[0]["count"],
                    "added_at": time.time()
                })
            
            # Save to memory
            self.memory_module.set_user_data("system_prompt_additions", self.system_prompt_additions)
            
            logger.info(f"Added system prompt addition for command: {command}")
    
    def check_for_learned_correction(self, command: str) -> Dict[str, Any]:
        """
        Check if a command should be corrected based on past learning.
        
        Args:
            command: Command to check
            
        Returns:
            Dictionary with check results
        """
        if not self.learning_enabled:
            return {
                "success": True,
                "should_correct": False,
                "command": command
            }
        
        # Normalize the command
        normalized_command = command.lower().strip()
        
        # Check exact match first
        if normalized_command in self.command_corrections:
            corrections = self.command_corrections[normalized_command]
            
            # Find correction with highest count
            if corrections:
                best_correction = max(corrections, key=lambda x: x["count"])
                
                if best_correction["count"] >= self.min_correction_threshold:
                    # Update last used time
                    best_correction["last_used"] = time.time()
                    self.memory_module.set_user_data("command_corrections", self.command_corrections)
                    
                    return {
                        "success": True,
                        "should_correct": True,
                        "original_command": command,
                        "corrected_command": best_correction["correction"],
                        "correction_confidence": min(0.9, best_correction["count"] / 10),
                        "message": f"Command corrected based on your previous feedback ({best_correction['count']} times)"
                    }
        
        # Check for similar commands if no exact match
        # This is a more expensive operation, so we do it only if needed
        similar_command = self._find_similar_command(normalized_command)
        
        if similar_command:
            corrections = self.command_corrections[similar_command]
            best_correction = max(corrections, key=lambda x: x["count"])
            
            # Only correct if confidence is high enough
            if best_correction["count"] >= self.min_correction_threshold + 1:  # Higher threshold for similar commands
                return {
                    "success": True,
                    "should_correct": True,
                    "original_command": command,
                    "corrected_command": best_correction["correction"],
                    "correction_confidence": min(0.7, best_correction["count"] / 15),  # Lower confidence for similar
                    "message": f"Command corrected based on similar previous feedback"
                }
        
        # No correction needed
        return {
            "success": True,
            "should_correct": False,
            "command": command
        }
    
    def _find_similar_command(self, normalized_command: str) -> Optional[str]:
        """
        Find a similar command in corrections.
        
        Args:
            normalized_command: Normalized command to check
            
        Returns:
            Similar command if found, None otherwise
        """
        # Simple similarity check - commands that contain each other or with small edit distance
        for cmd in self.command_corrections.keys():
            # Check if one contains the other
            if normalized_command in cmd or cmd in normalized_command:
                return cmd
            
            # Check edit distance for short commands
            if len(normalized_command) <= 20 and len(cmd) <= 20:
                if self._levenshtein_distance(normalized_command, cmd) <= 2:
                    return cmd
        
        return None
    
    def _levenshtein_distance(self, s1: str, s2: str) -> int:
        """
        Calculate Levenshtein (edit) distance between two strings.
        
        Args:
            s1: First string
            s2: Second string
            
        Returns:
            Edit distance
        """
        if len(s1) < len(s2):
            return self._levenshtein_distance(s2, s1)
        
        if len(s2) == 0:
            return len(s1)
        
        previous_row = range(len(s2) + 1)
        
        for i, c1 in enumerate(s1):
            current_row = [i + 1]
            for j, c2 in enumerate(s2):
                insertions = previous_row[j + 1] + 1
                deletions = current_row[j] + 1
                substitutions = previous_row[j] + (c1 != c2)
                current_row.append(min(insertions, deletions, substitutions))
            previous_row = current_row
        
        return previous_row[-1]
    
    def get_system_prompt_additions(self) -> Dict[str, Any]:
        """
        Get the learned additions to the system prompt.
        
        Returns:
            Dictionary with system prompt additions
        """
        if not self.learning_enabled:
            return {
                "success": True,
                "additions": [],
                "formatted_text": ""
            }
        
        if not self.system_prompt_additions:
            return {
                "success": True,
                "additions": [],
                "formatted_text": ""
            }
        
        # Format the additions into text
        formatted_text = "Based on user feedback, apply these corrections to commands:\n"
        
        for addition in self.system_prompt_additions:
            formatted_text += f"- When user says \"{addition['command']}\", interpret as \"{addition['correction']}\"\n"
        
        return {
            "success": True,
            "additions": self.system_prompt_additions,
            "formatted_text": formatted_text
        }
    
    def analyze_feedback_trends(self) -> Dict[str, Any]:
        """
        Analyze feedback trends to identify common issues or patterns.
        
        Returns:
            Dictionary with analysis results
        """
        if not self.feedback_records or len(self.feedback_records) < 5:
            return {
                "success": True,
                "message": "Not enough feedback data for meaningful analysis",
                "trends": []
            }
        
        # Extract recent feedback for analysis
        recent_feedback = self.feedback_records[-50:]  # Last 50 records
        
        # Count feedback by type
        feedback_counts = {
            "positive": 0,
            "negative": 0,
            "correction": 0
        }
        
        for record in recent_feedback:
            feedback_type = record.get("feedback_type")
            if feedback_type in feedback_counts:
                feedback_counts[feedback_type] += 1
        
        # Only analyze if we have enough negative feedback or corrections
        if feedback_counts["negative"] + feedback_counts["correction"] < 3:
            return {
                "success": True,
                "message": "Not enough negative feedback or corrections for analysis",
                "feedback_counts": feedback_counts,
                "trends": []
            }
        
        try:
            # Use OpenAI to analyze feedback trends
            sample_feedback = recent_feedback[-20:]  # Last 20 records for analysis
            
            # Prepare the data for analysis
            analysis_data = []
            for record in sample_feedback:
                analysis_data.append({
                    "command": record.get("command", ""),
                    "success": record.get("command_result", {}).get("success", False),
                    "feedback_type": record.get("feedback_type", ""),
                    "feedback_text": record.get("feedback_text", "")
                })
            
            prompt = f"""
            Analyze these user feedback records to identify patterns, common issues, or areas for improvement.
            
            Feedback data:
            {json.dumps(analysis_data, indent=2)}
            
            Identify:
            1. Common types of commands that receive negative feedback
            2. Patterns in user corrections
            3. Areas where the assistant is performing well
            4. Specific suggestions for improvement
            
            Format your response as a JSON object with:
            - "common_issues": Array of identified issues
            - "correction_patterns": Array of patterns in corrections
            - "strengths": Array of areas where the assistant performs well
            - "improvement_suggestions": Array of specific suggestions
            """
            
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=[
                    {"role": "system", "content": "You are an AI feedback analysis expert."},
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"},
                temperature=0.3,
                max_tokens=800
            )
            
            content = response.choices[0].message.content
            
            if not content:
                return {
                    "success": True,
                    "message": "Analysis completed but no insights generated",
                    "feedback_counts": feedback_counts,
                    "trends": []
                }
            
            analysis_result = json.loads(content)
            
            return {
                "success": True,
                "message": "Feedback analysis completed",
                "feedback_counts": feedback_counts,
                "common_issues": analysis_result.get("common_issues", []),
                "correction_patterns": analysis_result.get("correction_patterns", []),
                "strengths": analysis_result.get("strengths", []),
                "improvement_suggestions": analysis_result.get("improvement_suggestions", [])
            }
        
        except Exception as e:
            logger.error(f"Error analyzing feedback trends: {str(e)}")
            return {
                "success": False,
                "message": f"Error analyzing feedback trends: {str(e)}",
                "feedback_counts": feedback_counts
            }
    
    def set_learning_enabled(self, enabled: bool) -> Dict[str, Any]:
        """
        Enable or disable feedback learning.
        
        Args:
            enabled: True to enable, False to disable
            
        Returns:
            Dictionary with result
        """
        self.learning_enabled = bool(enabled)
        
        # Save to memory
        self.memory_module.set_preference("feedback_learning_enabled", self.learning_enabled)
        
        logger.info(f"Feedback learning enabled: {self.learning_enabled}")
        
        return {
            "success": True,
            "message": f"Feedback learning {'enabled' if enabled else 'disabled'}",
            "learning_enabled": self.learning_enabled
        }
    
    def set_correction_threshold(self, threshold: int) -> Dict[str, Any]:
        """
        Set the minimum correction threshold.
        
        Args:
            threshold: New threshold value
            
        Returns:
            Dictionary with result
        """
        if not isinstance(threshold, int) or threshold < 1:
            return {
                "success": False,
                "message": "Threshold must be a positive integer"
            }
        
        self.min_correction_threshold = threshold
        
        # Save to memory
        self.memory_module.set_preference("min_correction_threshold", self.min_correction_threshold)
        
        logger.info(f"Correction threshold set to {self.min_correction_threshold}")
        
        return {
            "success": True,
            "message": f"Correction threshold set to {self.min_correction_threshold}",
            "threshold": self.min_correction_threshold
        }
    
    def clear_corrections(self) -> Dict[str, Any]:
        """
        Clear all learned corrections.
        
        Returns:
            Dictionary with result
        """
        # Clear corrections and prompt additions
        self.command_corrections = {}
        self.system_prompt_additions = []
        
        # Save to memory
        self.memory_module.set_user_data("command_corrections", self.command_corrections)
        self.memory_module.set_user_data("system_prompt_additions", self.system_prompt_additions)
        
        logger.info("Cleared all learned corrections")
        
        return {
            "success": True,
            "message": "Cleared all learned corrections"
        }
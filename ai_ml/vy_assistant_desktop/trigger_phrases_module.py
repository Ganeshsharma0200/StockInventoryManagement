"""
Trigger phrases module for AI Desktop Assistant.
Allows users to set custom command prefixes like "Hey Vy".
"""
import logging
import re
from typing import Dict, Any, List, Optional, Tuple, Set

# Set up logging
logging.basicConfig(level=logging.INFO, 
                   format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class TriggerPhrasesModule:
    """Module for managing custom trigger phrases."""
    
    def __init__(self, memory_module):
        """
        Initialize the trigger phrases module.
        
        Args:
            memory_module: Memory module instance
        """
        self.memory_module = memory_module
        
        # Load trigger phrases from memory or use defaults
        self.trigger_phrases = memory_module.get_preference(
            "trigger_phrases",
            ["Hey Vy", "Vy", "Assistant"]
        )
        
        # Load active status from memory
        self.is_active = memory_module.get_preference("trigger_phrases_active", True)
        
        # Set the default trigger phrase
        self.default_trigger = memory_module.get_preference("default_trigger_phrase", "Hey Vy")
        
        logger.info(f"Trigger phrases module initialized with {len(self.trigger_phrases)} phrases")
        logger.info(f"Default trigger: {self.default_trigger}")
        logger.info(f"Trigger phrases active: {self.is_active}")
    
    def check_for_trigger(self, text: str) -> Dict[str, Any]:
        """
        Check if text contains a trigger phrase.
        
        Args:
            text: Input text to check
            
        Returns:
            Dictionary with check results
        """
        # Skip check if trigger phrases are disabled
        if not self.is_active:
            return {
                "success": True,
                "triggered": True,
                "text_without_trigger": text,
                "trigger_found": None,
                "trigger_required": False
            }
        
        # Check for each trigger phrase at the beginning of the text
        for phrase in self.trigger_phrases:
            # Create a regex pattern that matches the phrase at the beginning, case-insensitive
            # Allow for optional punctuation or space after the trigger
            pattern = re.compile(f"^{re.escape(phrase)}[,\\s]*", re.IGNORECASE)
            
            match = pattern.match(text)
            if match:
                # Remove the trigger phrase from the text
                text_without_trigger = pattern.sub("", text).strip()
                
                return {
                    "success": True,
                    "triggered": True,
                    "text_without_trigger": text_without_trigger,
                    "trigger_found": phrase,
                    "trigger_required": True
                }
        
        # No trigger found
        return {
            "success": True,
            "triggered": False,
            "text_without_trigger": text,
            "trigger_found": None,
            "trigger_required": True
        }
    
    def add_trigger_phrase(self, phrase: str) -> Dict[str, Any]:
        """
        Add a new trigger phrase.
        
        Args:
            phrase: Trigger phrase to add
            
        Returns:
            Dictionary with result
        """
        if not phrase or not isinstance(phrase, str):
            return {
                "success": False,
                "message": "Invalid trigger phrase"
            }
        
        # Clean the phrase
        phrase = phrase.strip()
        
        # Check if the phrase already exists
        if phrase.lower() in [p.lower() for p in self.trigger_phrases]:
            return {
                "success": False,
                "message": f"Trigger phrase '{phrase}' already exists"
            }
        
        # Add the phrase
        self.trigger_phrases.append(phrase)
        
        # Save to memory
        self.memory_module.set_preference("trigger_phrases", self.trigger_phrases)
        
        logger.info(f"Added trigger phrase: {phrase}")
        
        return {
            "success": True,
            "message": f"Added trigger phrase: {phrase}",
            "trigger_phrases": self.trigger_phrases
        }
    
    def remove_trigger_phrase(self, phrase: str) -> Dict[str, Any]:
        """
        Remove a trigger phrase.
        
        Args:
            phrase: Trigger phrase to remove
            
        Returns:
            Dictionary with result
        """
        # Find the phrase (case-insensitive)
        for i, p in enumerate(self.trigger_phrases):
            if p.lower() == phrase.lower():
                # Don't remove if it's the only trigger phrase
                if len(self.trigger_phrases) <= 1:
                    return {
                        "success": False,
                        "message": "Cannot remove the only trigger phrase"
                    }
                
                # Don't remove if it's the default trigger
                if p.lower() == self.default_trigger.lower():
                    return {
                        "success": False,
                        "message": "Cannot remove the default trigger phrase. Set a new default first."
                    }
                
                # Remove the phrase
                removed = self.trigger_phrases.pop(i)
                
                # Save to memory
                self.memory_module.set_preference("trigger_phrases", self.trigger_phrases)
                
                logger.info(f"Removed trigger phrase: {removed}")
                
                return {
                    "success": True,
                    "message": f"Removed trigger phrase: {removed}",
                    "trigger_phrases": self.trigger_phrases
                }
        
        # Phrase not found
        return {
            "success": False,
            "message": f"Trigger phrase '{phrase}' not found"
        }
    
    def set_default_trigger(self, phrase: str) -> Dict[str, Any]:
        """
        Set the default trigger phrase.
        
        Args:
            phrase: Phrase to set as default
            
        Returns:
            Dictionary with result
        """
        # Check if the phrase exists
        phrase_exists = False
        exact_phrase = phrase
        
        for p in self.trigger_phrases:
            if p.lower() == phrase.lower():
                phrase_exists = True
                exact_phrase = p  # Use the existing phrase with correct case
                break
        
        if not phrase_exists:
            return {
                "success": False,
                "message": f"Trigger phrase '{phrase}' does not exist. Add it first."
            }
        
        # Set the default trigger
        self.default_trigger = exact_phrase
        
        # Save to memory
        self.memory_module.set_preference("default_trigger_phrase", self.default_trigger)
        
        logger.info(f"Set default trigger phrase: {self.default_trigger}")
        
        return {
            "success": True,
            "message": f"Set default trigger phrase: {self.default_trigger}",
            "default_trigger": self.default_trigger
        }
    
    def get_triggers(self) -> Dict[str, Any]:
        """
        Get all trigger phrases.
        
        Returns:
            Dictionary with trigger phrases
        """
        return {
            "success": True,
            "trigger_phrases": self.trigger_phrases,
            "default_trigger": self.default_trigger,
            "is_active": self.is_active
        }
    
    def set_active_status(self, active: bool) -> Dict[str, Any]:
        """
        Enable or disable trigger phrase requirement.
        
        Args:
            active: True to require trigger phrases, False to accept all input
            
        Returns:
            Dictionary with result
        """
        self.is_active = bool(active)
        
        # Save to memory
        self.memory_module.set_preference("trigger_phrases_active", self.is_active)
        
        logger.info(f"Trigger phrases active: {self.is_active}")
        
        if self.is_active:
            return {
                "success": True,
                "message": "Trigger phrases are now required",
                "is_active": True
            }
        else:
            return {
                "success": True,
                "message": "Trigger phrases are now optional",
                "is_active": False
            }
    
    def add_command_with_trigger(self, text: str) -> Dict[str, Any]:
        """
        Add the default trigger to a command if it doesn't have one.
        
        Args:
            text: Command text
            
        Returns:
            Dictionary with processed command
        """
        # Skip if trigger phrases are disabled
        if not self.is_active:
            return {
                "success": True,
                "command": text,
                "was_modified": False
            }
        
        # Check if the command already has a trigger
        trigger_check = self.check_for_trigger(text)
        
        if trigger_check["triggered"]:
            # Command already has a trigger, no need to modify
            return {
                "success": True,
                "command": text,
                "was_modified": False
            }
        
        # Add the default trigger
        command_with_trigger = f"{self.default_trigger} {text}"
        
        return {
            "success": True,
            "command": command_with_trigger,
            "original_command": text,
            "was_modified": True,
            "trigger_added": self.default_trigger
        }
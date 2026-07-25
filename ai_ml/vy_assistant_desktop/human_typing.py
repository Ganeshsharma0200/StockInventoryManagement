"""
Human-like typing module for AI Desktop Assistant.
Simulates natural typing patterns to avoid detection as automated input.
"""
import logging
import time
import random
import string
from typing import Dict, Any, List, Optional, Union, Tuple
import pyautogui
import keyboard

# Set up logging
logging.basicConfig(level=logging.INFO, 
                   format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class HumanTypingModule:
    """Module for simulating human-like typing patterns."""
    
    def __init__(self):
        """Initialize the human typing module."""
        # Default typing speed parameters (in seconds)
        self.typing_speed = {
            'base_delay': 0.1,       # Base delay between keypresses
            'random_factor': 0.05,   # Random variation in timing
            'mistake_rate': 0.02,    # Probability of making a typo
            'correction_delay': 0.3, # Delay before correcting a typo
            'burst_probability': 0.2, # Probability of typing a burst of characters quickly
            'burst_speed': 0.03,     # Speed during a typing burst
            'burst_max_length': 5,   # Maximum length of a typing burst
            'pause_probability': 0.01, # Probability of a longer pause while typing
            'pause_duration': 0.5,   # Duration of longer pauses
            'key_weights': {}        # Custom weights for different keys
        }
        
        # Initialize key weights based on common typing patterns
        self._initialize_key_weights()
        
        logger.info("Human typing module initialized")
    
    def _initialize_key_weights(self) -> None:
        """Initialize weights for different keys."""
        # Typical delays for different key categories
        key_weights = {
            'space': 1.2,       # Space often has a slightly longer delay
            'shift': 1.3,       # Shift key takes more time (capitalization)
            'backspace': 1.1,   # Backspace is usually pressed deliberately
            'enter': 1.5,       # Enter key usually has a longer pause
            'tab': 1.3,         # Tab key also has a longer pause
            'punctuation': 1.1, # Punctuation often has a slight delay
            'numbers': 1.05,    # Numbers might be slower for touch typists
            'navigation': 1.2,  # Arrow keys, home, end, etc.
            'common_letters': 0.9, # Most common letters are typed faster
            'rare_letters': 1.1  # Less common letters might be slower
        }
        
        # Common letters in English
        common_letters = 'etaoinsrhdlu'
        rare_letters = 'jkqxz'
        punctuation = ',.;:!?-\'"`()[]{}<>@#$%^&*_=+\\|/~'
        
        # Set weights for individual keys
        for key in string.ascii_lowercase:
            if key in common_letters:
                self.typing_speed['key_weights'][key] = key_weights['common_letters']
            elif key in rare_letters:
                self.typing_speed['key_weights'][key] = key_weights['rare_letters']
            else:
                self.typing_speed['key_weights'][key] = 1.0  # Default weight
        
        # Add weights for other characters
        for key in string.digits:
            self.typing_speed['key_weights'][key] = key_weights['numbers']
        
        for key in punctuation:
            self.typing_speed['key_weights'][key] = key_weights['punctuation']
        
        # Special keys
        self.typing_speed['key_weights']['space'] = key_weights['space']
        self.typing_speed['key_weights']['backspace'] = key_weights['backspace']
        self.typing_speed['key_weights']['enter'] = key_weights['enter']
        self.typing_speed['key_weights']['tab'] = key_weights['tab']
        self.typing_speed['key_weights']['shift'] = key_weights['shift']
        
        # Navigation keys
        for key in ['up', 'down', 'left', 'right', 'home', 'end', 'pageup', 'pagedown']:
            self.typing_speed['key_weights'][key] = key_weights['navigation']
    
    def set_typing_speed(self, 
                        speed_profile: str = 'normal', 
                        custom_params: Optional[Dict[str, Any]] = None) -> None:
        """
        Set the typing speed parameters.
        
        Args:
            speed_profile: Predefined speed profile ('slow', 'normal', 'fast', 'erratic')
            custom_params: Optional dictionary of custom parameters
        """
        # Predefined speed profiles
        profiles = {
            'slow': {
                'base_delay': 0.18,
                'random_factor': 0.07,
                'mistake_rate': 0.01,
                'burst_probability': 0.1,
                'pause_probability': 0.03
            },
            'normal': {
                'base_delay': 0.1,
                'random_factor': 0.05,
                'mistake_rate': 0.02,
                'burst_probability': 0.2,
                'pause_probability': 0.01
            },
            'fast': {
                'base_delay': 0.05,
                'random_factor': 0.03,
                'mistake_rate': 0.03,
                'burst_probability': 0.3,
                'pause_probability': 0.005
            },
            'erratic': {
                'base_delay': 0.12,
                'random_factor': 0.1,
                'mistake_rate': 0.05,
                'burst_probability': 0.15,
                'pause_probability': 0.04
            }
        }
        
        # Set the profile
        if speed_profile in profiles:
            for key, value in profiles[speed_profile].items():
                self.typing_speed[key] = value
        
        # Apply custom parameters if provided
        if custom_params:
            for key, value in custom_params.items():
                if key in self.typing_speed:
                    self.typing_speed[key] = value
        
        logger.info(f"Typing speed set to {speed_profile} profile with base_delay={self.typing_speed['base_delay']}")
    
    def type_text(self, text: str, speed_profile: str = 'normal') -> Dict[str, Any]:
        """
        Type text with human-like patterns.
        
        Args:
            text: The text to type
            speed_profile: Predefined speed profile
            
        Returns:
            Result dictionary with success status and message
        """
        if not text:
            return {
                "success": False,
                "message": "No text provided for typing"
            }
        
        # Set the typing speed profile
        self.set_typing_speed(speed_profile)
        
        try:
            self._type_text_with_human_patterns(text)
            
            return {
                "success": True,
                "message": f"Typed text with {speed_profile} human-like patterns",
                "text": text,
                "speed_profile": speed_profile
            }
        except Exception as e:
            logger.error(f"Error typing text: {str(e)}")
            return {
                "success": False,
                "message": f"Error typing text: {str(e)}"
            }
    
    def _type_text_with_human_patterns(self, text: str) -> None:
        """
        Implement the actual typing with human-like patterns.
        
        Args:
            text: The text to type
        """
        i = 0
        while i < len(text):
            # Check if we should make a mistake
            if random.random() < self.typing_speed['mistake_rate']:
                # Make a typo by pressing a nearby key
                typo_key = self._get_nearby_key(text[i])
                pyautogui.press(typo_key)
                
                # Pause briefly before correcting
                time.sleep(self.typing_speed['correction_delay'])
                
                # Correct the typo
                pyautogui.press('backspace')
                
                # Now type the correct character in the next iteration
                continue
            
            # Check if we should type a burst of characters
            if random.random() < self.typing_speed['burst_probability']:
                # Determine burst length (don't exceed text length)
                burst_length = min(
                    random.randint(2, self.typing_speed['burst_max_length']),
                    len(text) - i
                )
                
                # Type the burst quickly
                for j in range(burst_length):
                    if i + j < len(text):
                        self._type_character(text[i + j], self.typing_speed['burst_speed'])
                
                # Advance the index
                i += burst_length
                continue
            
            # Check if we should take a longer pause
            if random.random() < self.typing_speed['pause_probability']:
                time.sleep(self.typing_speed['pause_duration'])
            
            # Type the current character normally
            if i < len(text):
                self._type_character(text[i])
            
            # Move to the next character
            i += 1
    
    def _type_character(self, char: str, override_delay: Optional[float] = None) -> None:
        """
        Type a single character with appropriate timing.
        
        Args:
            char: The character to type
            override_delay: Optional override for the delay
        """
        # Handle special cases like space, shift+character, etc.
        if char == ' ':
            pyautogui.press('space')
        elif char == '\n' or char == '\r':
            pyautogui.press('enter')
        elif char == '\t':
            pyautogui.press('tab')
        elif char.isupper():
            # For uppercase letters, hold shift and press the lowercase letter
            with pyautogui.hold('shift'):
                pyautogui.press(char.lower())
        else:
            # For normal characters
            pyautogui.press(char)
        
        # Calculate delay
        if override_delay is not None:
            delay = override_delay
        else:
            # Base delay plus random variation
            delay = self.typing_speed['base_delay']
            
            # Apply key-specific weight if available
            if char.lower() in self.typing_speed['key_weights']:
                delay *= self.typing_speed['key_weights'][char.lower()]
            
            # Add random variation
            delay += random.uniform(-self.typing_speed['random_factor'], 
                                   self.typing_speed['random_factor'])
            
            # Ensure minimum delay
            delay = max(0.01, delay)
        
        # Wait before the next character
        time.sleep(delay)
    
    def _get_nearby_key(self, char: str) -> str:
        """
        Get a key that's nearby on the keyboard (for realistic typos).
        
        Args:
            char: The intended character
            
        Returns:
            A nearby character
        """
        # QWERTY keyboard layout adjacency
        keyboard_adjacency = {
            'a': ['q', 'w', 's', 'z'],
            'b': ['v', 'g', 'h', 'n'],
            'c': ['x', 'd', 'f', 'v'],
            'd': ['s', 'e', 'r', 'f', 'c', 'x'],
            'e': ['w', 's', 'd', 'r'],
            'f': ['d', 'r', 't', 'g', 'v', 'c'],
            'g': ['f', 't', 'y', 'h', 'b', 'v'],
            'h': ['g', 'y', 'u', 'j', 'n', 'b'],
            'i': ['u', 'j', 'k', 'o'],
            'j': ['h', 'u', 'i', 'k', 'm', 'n'],
            'k': ['j', 'i', 'o', 'l', 'm'],
            'l': ['k', 'o', 'p', ';'],
            'm': ['n', 'j', 'k', ','],
            'n': ['b', 'h', 'j', 'm'],
            'o': ['i', 'k', 'l', 'p'],
            'p': ['o', 'l', ';', '['],
            'q': ['1', '2', 'w', 'a'],
            'r': ['e', 'd', 'f', 't'],
            's': ['a', 'w', 'e', 'd', 'x', 'z'],
            't': ['r', 'f', 'g', 'y'],
            'u': ['y', 'h', 'j', 'i'],
            'v': ['c', 'f', 'g', 'b'],
            'w': ['q', 'a', 's', 'e'],
            'x': ['z', 's', 'd', 'c'],
            'y': ['t', 'g', 'h', 'u'],
            'z': ['a', 's', 'x'],
            '0': ['9', '-', 'p'],
            '1': ['q', '2'],
            '2': ['1', 'q', 'w', '3'],
            '3': ['2', 'w', 'e', '4'],
            '4': ['3', 'e', 'r', '5'],
            '5': ['4', 'r', 't', '6'],
            '6': ['5', 't', 'y', '7'],
            '7': ['6', 'y', 'u', '8'],
            '8': ['7', 'u', 'i', '9'],
            '9': ['8', 'i', 'o', '0'],
            ' ': [' ']  # Space typically doesn't have typos
        }
        
        # Get lowercase version for lookup
        lookup_char = char.lower()
        
        # If it's a known key, return a random adjacent key
        if lookup_char in keyboard_adjacency:
            return random.choice(keyboard_adjacency[lookup_char])
        
        # For unknown keys, just return the same character
        return char
    
    def press_key_combination(self, keys: List[str], delay: float = 0.1) -> Dict[str, Any]:
        """
        Press a combination of keys with human-like timing.
        
        Args:
            keys: List of keys to press simultaneously
            delay: Delay between pressing and releasing
            
        Returns:
            Result dictionary with success status and message
        """
        if not keys:
            return {
                "success": False,
                "message": "No keys provided"
            }
        
        try:
            # Add slight random delay before pressing
            time.sleep(random.uniform(0.05, 0.15))
            
            # Press the keys in sequence
            for key in keys:
                pyautogui.keyDown(key)
                time.sleep(random.uniform(0.01, 0.03))  # Small delay between keys
            
            # Hold for the specified delay (with some randomness)
            actual_delay = delay + random.uniform(-0.02, 0.02)
            time.sleep(max(0.01, actual_delay))
            
            # Release the keys in reverse order
            for key in reversed(keys):
                pyautogui.keyUp(key)
                time.sleep(random.uniform(0.01, 0.03))  # Small delay between releases
            
            return {
                "success": True,
                "message": f"Pressed key combination: {'+'.join(keys)}",
                "keys": keys
            }
        
        except Exception as e:
            logger.error(f"Error pressing key combination: {str(e)}")
            
            # Try to release any possibly still-pressed keys
            for key in keys:
                try:
                    pyautogui.keyUp(key)
                except:
                    pass
            
            return {
                "success": False,
                "message": f"Error pressing key combination: {str(e)}"
            }
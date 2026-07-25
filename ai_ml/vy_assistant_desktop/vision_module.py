"""
Vision module for AI Desktop Assistant.
Provides screen recognition capabilities.
"""
import os
import logging
import time
import base64
import io
from typing import Dict, Any, List, Tuple, Optional
import json

import pyautogui
from PIL import Image, ImageGrab
import numpy as np
from openai import OpenAI

# Set up logging
logging.basicConfig(level=logging.INFO, 
                   format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class VisionModule:
    """Vision module for detecting and interacting with screen elements."""
    
    def __init__(self, api_key: str):
        """
        Initialize the vision module.
        
        Args:
            api_key: OpenAI API key
        """
        self.api_key = api_key
        self.openai_client = OpenAI(api_key=api_key)
        self.last_screenshot = None
        self.last_analysis = None
        self.cache_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cache")
        
        # Create cache directory if it doesn't exist
        if not os.path.exists(self.cache_dir):
            os.makedirs(self.cache_dir)
        
        logger.info("Vision module initialized")
    
    def take_screenshot(self, region: Optional[Tuple[int, int, int, int]] = None) -> Image.Image:
        """
        Take a screenshot of the entire screen or a specific region.
        
        Args:
            region: Optional tuple of (left, top, width, height) defining the region to capture
            
        Returns:
            PIL Image of the screenshot
        """
        if region:
            screenshot = pyautogui.screenshot(region=region)
        else:
            screenshot = pyautogui.screenshot()
        
        self.last_screenshot = screenshot
        return screenshot
    
    def save_screenshot(self, file_path: Optional[str] = None) -> str:
        """
        Save the current screenshot to a file.
        
        Args:
            file_path: Optional file path, if None a path will be generated
            
        Returns:
            Path to the saved screenshot
        """
        if not self.last_screenshot:
            self.take_screenshot()
        
        if not file_path:
            file_path = os.path.join(self.cache_dir, f"screenshot_{int(time.time())}.png")
        
        self.last_screenshot.save(file_path)
        logger.info(f"Screenshot saved to {file_path}")
        return file_path
    
    def _encode_image_to_base64(self, image: Image.Image) -> str:
        """
        Encode a PIL Image to base64.
        
        Args:
            image: PIL Image to encode
            
        Returns:
            Base64 encoded string
        """
        buffered = io.BytesIO()
        image.save(buffered, format="PNG")
        return base64.b64encode(buffered.getvalue()).decode("utf-8")
    
    def analyze_screen(self, screenshot: Optional[Image.Image] = None, 
                      prompt: str = "Describe what you see on this screen in detail.") -> Dict[str, Any]:
        """
        Analyze the current screen using OpenAI's vision model.
        
        Args:
            screenshot: Optional screenshot to analyze, if None the current screenshot will be used
            prompt: Text prompt for the vision model
            
        Returns:
            Dictionary with analysis results
        """
        if not screenshot:
            if not self.last_screenshot:
                self.take_screenshot()
            screenshot = self.last_screenshot
        
        # Encode the image to base64
        base64_image = self._encode_image_to_base64(screenshot)
        
        try:
            # Send the image to OpenAI for analysis
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=[
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "text", 
                                "text": prompt
                            },
                            {
                                "type": "image_url",
                                "image_url": {
                                    "url": f"data:image/png;base64,{base64_image}"
                                }
                            }
                        ]
                    }
                ],
                max_tokens=1000
            )
            
            description = response.choices[0].message.content
            
            # Store the analysis
            self.last_analysis = {
                "timestamp": time.time(),
                "description": description,
                "prompt": prompt
            }
            
            return self.last_analysis
            
        except Exception as e:
            logger.error(f"Error analyzing screen: {str(e)}")
            return {
                "error": str(e),
                "timestamp": time.time(),
                "prompt": prompt
            }
    
    def find_ui_elements(self, screenshot: Optional[Image.Image] = None, 
                        element_type: Optional[str] = None) -> Dict[str, Any]:
        """
        Find UI elements on the screen.
        
        Args:
            screenshot: Optional screenshot to analyze, if None the current screenshot will be used
            element_type: Optional type of elements to find (buttons, text fields, etc.)
            
        Returns:
            Dictionary with detected UI elements
        """
        if not screenshot:
            if not self.last_screenshot:
                self.take_screenshot()
            screenshot = self.last_screenshot
        
        # Encode the image to base64
        base64_image = self._encode_image_to_base64(screenshot)
        
        # Create a prompt for finding UI elements
        if element_type:
            prompt = f"Find all {element_type} in this screenshot. For each element, provide its position (coordinates) and description. Return the information in JSON format."
        else:
            prompt = "Find all UI elements (buttons, text fields, checkboxes, dropdown menus, etc.) in this screenshot. For each element, provide its type, position (coordinates), and description. Return the information in JSON format."
        
        try:
            # Send the image to OpenAI for analysis
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=[
                    {
                        "role": "system",
                        "content": "You are a computer vision expert specialized in UI analysis. Your task is to identify UI elements in screenshots and return their positions and descriptions in a structured JSON format."
                    },
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "text", 
                                "text": prompt
                            },
                            {
                                "type": "image_url",
                                "image_url": {
                                    "url": f"data:image/png;base64,{base64_image}"
                                }
                            }
                        ]
                    }
                ],
                response_format={"type": "json_object"},
                max_tokens=2000
            )
            
            content = response.choices[0].message.content
            
            # Try to parse the JSON response
            try:
                elements = json.loads(content)
                return {
                    "success": True,
                    "elements": elements,
                    "timestamp": time.time(),
                    "element_type": element_type
                }
            except json.JSONDecodeError:
                # If OpenAI didn't return valid JSON, try to extract it from the response
                logger.warning("Failed to parse JSON from OpenAI response, returning raw response")
                return {
                    "success": False,
                    "raw_response": content,
                    "timestamp": time.time(),
                    "element_type": element_type
                }
            
        except Exception as e:
            logger.error(f"Error finding UI elements: {str(e)}")
            return {
                "success": False,
                "error": str(e),
                "timestamp": time.time(),
                "element_type": element_type
            }
    
    def find_text_on_screen(self, screenshot: Optional[Image.Image] = None, 
                          text_to_find: Optional[str] = None) -> Dict[str, Any]:
        """
        Find text on the screen using OCR via the vision model.
        
        Args:
            screenshot: Optional screenshot to analyze, if None the current screenshot will be used
            text_to_find: Optional text to find, if None all text will be extracted
            
        Returns:
            Dictionary with detected text and locations
        """
        if not screenshot:
            if not self.last_screenshot:
                self.take_screenshot()
            screenshot = self.last_screenshot
        
        # Encode the image to base64
        base64_image = self._encode_image_to_base64(screenshot)
        
        # Create prompt for finding text
        if text_to_find:
            prompt = f"Find the text '{text_to_find}' in this screenshot. If found, provide its exact position (coordinates). Return the information in JSON format."
        else:
            prompt = "Extract all text visible in this screenshot. For each text block, provide its content and position (coordinates). Return the information in JSON format."
        
        try:
            # Send the image to OpenAI for text extraction
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=[
                    {
                        "role": "system",
                        "content": "You are an OCR expert. Your task is to extract text from screenshots and return the text content and positions in a structured JSON format."
                    },
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "text", 
                                "text": prompt
                            },
                            {
                                "type": "image_url",
                                "image_url": {
                                    "url": f"data:image/png;base64,{base64_image}"
                                }
                            }
                        ]
                    }
                ],
                response_format={"type": "json_object"},
                max_tokens=1500
            )
            
            content = response.choices[0].message.content
            
            # Try to parse the JSON response
            try:
                text_data = json.loads(content)
                return {
                    "success": True,
                    "text_data": text_data,
                    "timestamp": time.time(),
                    "text_to_find": text_to_find
                }
            except json.JSONDecodeError:
                # If OpenAI didn't return valid JSON, try to extract it from the response
                logger.warning("Failed to parse JSON from OpenAI response, returning raw response")
                return {
                    "success": False,
                    "raw_response": content,
                    "timestamp": time.time(),
                    "text_to_find": text_to_find
                }
            
        except Exception as e:
            logger.error(f"Error finding text on screen: {str(e)}")
            return {
                "success": False,
                "error": str(e),
                "timestamp": time.time(),
                "text_to_find": text_to_find
            }
    
    def identify_application(self, screenshot: Optional[Image.Image] = None) -> Dict[str, Any]:
        """
        Identify which application is currently active in the screenshot.
        
        Args:
            screenshot: Optional screenshot to analyze, if None the current screenshot will be used
            
        Returns:
            Dictionary with application information
        """
        if not screenshot:
            if not self.last_screenshot:
                self.take_screenshot()
            screenshot = self.last_screenshot
        
        # Encode the image to base64
        base64_image = self._encode_image_to_base64(screenshot)
        
        prompt = "Identify which application is shown in this screenshot. Look for title bars, app-specific UI elements, and distinctive features. Return the application name, its category, and confidence level in JSON format."
        
        try:
            # Send the image to OpenAI for application identification
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=[
                    {
                        "role": "system",
                        "content": "You are an expert at identifying software applications from screenshots. Your task is to identify the application shown in the screenshot and return the information in a structured JSON format."
                    },
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "text", 
                                "text": prompt
                            },
                            {
                                "type": "image_url",
                                "image_url": {
                                    "url": f"data:image/png;base64,{base64_image}"
                                }
                            }
                        ]
                    }
                ],
                response_format={"type": "json_object"},
                max_tokens=1000
            )
            
            content = response.choices[0].message.content
            
            # Try to parse the JSON response
            try:
                app_info = json.loads(content)
                return {
                    "success": True,
                    "app_info": app_info,
                    "timestamp": time.time()
                }
            except json.JSONDecodeError:
                # If OpenAI didn't return valid JSON, try to extract it from the response
                logger.warning("Failed to parse JSON from OpenAI response, returning raw response")
                return {
                    "success": False,
                    "raw_response": content,
                    "timestamp": time.time()
                }
            
        except Exception as e:
            logger.error(f"Error identifying application: {str(e)}")
            return {
                "success": False,
                "error": str(e),
                "timestamp": time.time()
            }
    
    def detect_changes(self, before_screenshot: Image.Image, after_screenshot: Image.Image) -> Dict[str, Any]:
        """
        Detect changes between two screenshots.
        
        Args:
            before_screenshot: Screenshot before an action
            after_screenshot: Screenshot after an action
            
        Returns:
            Dictionary with detected changes
        """
        # Encode the images to base64
        before_base64 = self._encode_image_to_base64(before_screenshot)
        after_base64 = self._encode_image_to_base64(after_screenshot)
        
        prompt = "Compare these two screenshots taken before and after an action. Identify and describe all visible changes between them. Focus on UI changes, new elements, text changes, etc. Return the information in JSON format."
        
        try:
            # Send the images to OpenAI for change detection
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=[
                    {
                        "role": "system",
                        "content": "You are an expert at detecting visual changes between screenshots. Your task is to identify all changes between the 'before' and 'after' screenshots and return the information in a structured JSON format."
                    },
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "text", 
                                "text": prompt + " First image is BEFORE, second image is AFTER."
                            },
                            {
                                "type": "image_url",
                                "image_url": {
                                    "url": f"data:image/png;base64,{before_base64}"
                                }
                            },
                            {
                                "type": "image_url",
                                "image_url": {
                                    "url": f"data:image/png;base64,{after_base64}"
                                }
                            }
                        ]
                    }
                ],
                response_format={"type": "json_object"},
                max_tokens=1500
            )
            
            content = response.choices[0].message.content
            
            # Try to parse the JSON response
            try:
                changes = json.loads(content)
                return {
                    "success": True,
                    "changes": changes,
                    "timestamp": time.time()
                }
            except json.JSONDecodeError:
                # If OpenAI didn't return valid JSON, try to extract it from the response
                logger.warning("Failed to parse JSON from OpenAI response, returning raw response")
                return {
                    "success": False,
                    "raw_response": content,
                    "timestamp": time.time()
                }
            
        except Exception as e:
            logger.error(f"Error detecting changes: {str(e)}")
            return {
                "success": False,
                "error": str(e),
                "timestamp": time.time()
            }
    
    def get_element_by_description(self, description: str, 
                                 screenshot: Optional[Image.Image] = None) -> Dict[str, Any]:
        """
        Find a UI element based on its description.
        
        Args:
            description: Description of the element to find (e.g., "Login button", "Username field")
            screenshot: Optional screenshot to analyze, if None the current screenshot will be used
            
        Returns:
            Dictionary with information about the found element
        """
        if not screenshot:
            if not self.last_screenshot:
                self.take_screenshot()
            screenshot = self.last_screenshot
        
        # Encode the image to base64
        base64_image = self._encode_image_to_base64(screenshot)
        
        prompt = f"Find the UI element described as '{description}' in this screenshot. Provide its type, position (coordinates), and any relevant properties. Return the information in JSON format."
        
        try:
            # Send the image to OpenAI for element detection
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=[
                    {
                        "role": "system",
                        "content": "You are an expert at identifying UI elements in screenshots. Your task is to find a specific UI element based on its description and return its position and properties in a structured JSON format."
                    },
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "text", 
                                "text": prompt
                            },
                            {
                                "type": "image_url",
                                "image_url": {
                                    "url": f"data:image/png;base64,{base64_image}"
                                }
                            }
                        ]
                    }
                ],
                response_format={"type": "json_object"},
                max_tokens=1000
            )
            
            content = response.choices[0].message.content
            
            # Try to parse the JSON response
            try:
                element_info = json.loads(content)
                
                # Extract coordinates if available
                x = None
                y = None
                if "position" in element_info:
                    x = element_info["position"].get("x")
                    y = element_info["position"].get("y")
                elif "coordinates" in element_info:
                    x = element_info["coordinates"].get("x")
                    y = element_info["coordinates"].get("y")
                elif "x" in element_info and "y" in element_info:
                    x = element_info.get("x")
                    y = element_info.get("y")
                
                return {
                    "success": True,
                    "element_info": element_info,
                    "x": x,
                    "y": y,
                    "description": description,
                    "timestamp": time.time()
                }
            except json.JSONDecodeError:
                # If OpenAI didn't return valid JSON, try to extract it from the response
                logger.warning("Failed to parse JSON from OpenAI response, returning raw response")
                return {
                    "success": False,
                    "raw_response": content,
                    "description": description,
                    "timestamp": time.time()
                }
            
        except Exception as e:
            logger.error(f"Error finding element by description: {str(e)}")
            return {
                "success": False,
                "error": str(e),
                "description": description,
                "timestamp": time.time()
            }
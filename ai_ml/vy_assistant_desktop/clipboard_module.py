"""
Clipboard module for AI Desktop Assistant.
Manages clipboard content for copying and pasting between applications.
"""
import os
import logging
import time
import json
import pyperclip
import threading
from typing import Dict, Any, List, Optional
from PIL import ImageGrab, Image
import io
import base64

# Set up logging
logging.basicConfig(level=logging.INFO, 
                   format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class ClipboardModule:
    """Module for managing clipboard content."""
    
    def __init__(self, memory_module, max_history: int = 20):
        """
        Initialize the clipboard module.
        
        Args:
            memory_module: Memory module for storing clipboard history
            max_history: Maximum number of clipboard items to keep in history
        """
        self.memory_module = memory_module
        self.max_history = max_history
        self.clipboard_history = []
        self.monitoring = False
        self.monitor_thread = None
        self.last_content = None
        
        # Load history from memory if available
        self._load_history()
        
        logger.info(f"Clipboard module initialized with max_history={max_history}")
    
    def _load_history(self) -> None:
        """Load clipboard history from memory."""
        try:
            saved_history = self.memory_module.get_user_data("clipboard_history")
            if saved_history and isinstance(saved_history, list):
                # Only keep the text entries, as image data might be large
                text_entries = [entry for entry in saved_history if entry.get("type") == "text"]
                self.clipboard_history = text_entries[:self.max_history]
                logger.debug(f"Loaded {len(self.clipboard_history)} clipboard history items from memory")
        except Exception as e:
            logger.warning(f"Failed to load clipboard history from memory: {str(e)}")
    
    def _save_history(self) -> None:
        """Save clipboard history to memory."""
        try:
            # Save only text entries to memory
            text_entries = [entry for entry in self.clipboard_history if entry.get("type") == "text"]
            self.memory_module.set_user_data("clipboard_history", text_entries)
            logger.debug(f"Saved {len(text_entries)} clipboard history items to memory")
        except Exception as e:
            logger.warning(f"Failed to save clipboard history to memory: {str(e)}")
    
    def copy_to_clipboard(self, content: Any, content_type: str = "text") -> Dict[str, Any]:
        """
        Copy content to the clipboard.
        
        Args:
            content: The content to copy (string for text, PIL Image for image)
            content_type: The type of content ('text' or 'image')
            
        Returns:
            Result dictionary with success status and message
        """
        try:
            if content_type == "text":
                # Copy text to clipboard
                if not isinstance(content, str):
                    content = str(content)
                
                pyperclip.copy(content)
                
                # Add to history
                self._add_to_history(content, "text")
                
                return {
                    "success": True,
                    "message": f"Copied to clipboard: {content[:50]}..." if len(content) > 50 else f"Copied to clipboard: {content}",
                    "content": content,
                    "type": "text"
                }
            
            elif content_type == "image":
                # For images, we can't directly use pyperclip
                # This is platform-dependent and might not work on all systems
                if not isinstance(content, Image.Image):
                    return {
                        "success": False,
                        "message": "Content must be a PIL Image for image clipboard operations"
                    }
                
                # Platform-specific image copying
                if os.name == 'nt':  # Windows
                    # This requires the PIL and win32clipboard modules
                    try:
                        import win32clipboard
                        from io import BytesIO
                        
                        # Convert image to BMP format
                        output = BytesIO()
                        content.convert('RGB').save(output, 'BMP')
                        data = output.getvalue()[14:]  # Skip the BMP header
                        output.close()
                        
                        # Copy to clipboard
                        win32clipboard.OpenClipboard()
                        win32clipboard.EmptyClipboard()
                        win32clipboard.SetClipboardData(win32clipboard.CF_DIB, data)
                        win32clipboard.CloseClipboard()
                        
                        # Add to history (store a small version for display)
                        small_img = content.copy()
                        small_img.thumbnail((100, 100))
                        image_data = self._image_to_base64(small_img)
                        self._add_to_history(image_data, "image")
                        
                        return {
                            "success": True,
                            "message": "Image copied to clipboard",
                            "type": "image"
                        }
                    except Exception as e:
                        logger.error(f"Failed to copy image to clipboard: {str(e)}")
                        return {
                            "success": False,
                            "message": f"Failed to copy image to clipboard: {str(e)}"
                        }
                
                else:  # macOS, Linux
                    return {
                        "success": False,
                        "message": "Image clipboard operations not supported on this platform"
                    }
            
            else:
                return {
                    "success": False,
                    "message": f"Unsupported content type: {content_type}"
                }
        
        except Exception as e:
            logger.error(f"Error copying to clipboard: {str(e)}")
            return {
                "success": False,
                "message": f"Error copying to clipboard: {str(e)}"
            }
    
    def paste_from_clipboard(self, target_type: str = "auto") -> Dict[str, Any]:
        """
        Paste content from the clipboard.
        
        Args:
            target_type: The expected content type ('text', 'image', or 'auto')
            
        Returns:
            Result dictionary with success status, message, and content
        """
        try:
            if target_type == "text" or target_type == "auto":
                # Try to get text from clipboard
                try:
                    text = pyperclip.paste()
                    
                    if text:
                        return {
                            "success": True,
                            "message": f"Pasted from clipboard: {text[:50]}..." if len(text) > 50 else f"Pasted from clipboard: {text}",
                            "content": text,
                            "type": "text"
                        }
                    elif target_type == "text":
                        return {
                            "success": False,
                            "message": "No text content in clipboard"
                        }
                except Exception as e:
                    logger.warning(f"Failed to paste text from clipboard: {str(e)}")
                    if target_type == "text":
                        return {
                            "success": False,
                            "message": f"Failed to paste text from clipboard: {str(e)}"
                        }
            
            if target_type == "image" or target_type == "auto":
                # Try to get image from clipboard
                try:
                    image = ImageGrab.grabclipboard()
                    
                    if image and isinstance(image, Image.Image):
                        return {
                            "success": True,
                            "message": "Pasted image from clipboard",
                            "content": image,
                            "type": "image"
                        }
                    elif target_type == "image":
                        return {
                            "success": False,
                            "message": "No image content in clipboard"
                        }
                except Exception as e:
                    logger.warning(f"Failed to paste image from clipboard: {str(e)}")
                    if target_type == "image":
                        return {
                            "success": False,
                            "message": f"Failed to paste image from clipboard: {str(e)}"
                        }
            
            # If we get here and target_type is "auto", neither text nor image was found
            if target_type == "auto":
                return {
                    "success": False,
                    "message": "No content found in clipboard"
                }
            
            return {
                "success": False,
                "message": f"Unsupported target type: {target_type}"
            }
        
        except Exception as e:
            logger.error(f"Error pasting from clipboard: {str(e)}")
            return {
                "success": False,
                "message": f"Error pasting from clipboard: {str(e)}"
            }
    
    def get_clipboard_history(self, limit: Optional[int] = None) -> List[Dict[str, Any]]:
        """
        Get the clipboard history.
        
        Args:
            limit: Optional limit on number of items to return
            
        Returns:
            List of clipboard history items
        """
        if limit is None:
            return self.clipboard_history.copy()
        else:
            return self.clipboard_history[-limit:]
    
    def start_monitoring(self) -> bool:
        """
        Start monitoring the clipboard for changes.
        
        Returns:
            True if monitoring started successfully, False otherwise
        """
        if self.monitoring:
            logger.warning("Clipboard monitoring is already running")
            return False
        
        self.monitoring = True
        self.monitor_thread = threading.Thread(target=self._monitor_clipboard, daemon=True)
        self.monitor_thread.start()
        
        logger.info("Clipboard monitoring started")
        return True
    
    def stop_monitoring(self) -> bool:
        """
        Stop monitoring the clipboard.
        
        Returns:
            True if monitoring stopped successfully, False otherwise
        """
        if not self.monitoring:
            logger.warning("Clipboard monitoring is not running")
            return False
        
        self.monitoring = False
        if self.monitor_thread:
            self.monitor_thread.join(timeout=1.0)
            self.monitor_thread = None
        
        logger.info("Clipboard monitoring stopped")
        return True
    
    def is_monitoring(self) -> bool:
        """
        Check if clipboard monitoring is running.
        
        Returns:
            True if monitoring is running, False otherwise
        """
        return self.monitoring
    
    def _monitor_clipboard(self) -> None:
        """Monitor the clipboard for changes and update history."""
        logger.debug("Clipboard monitor thread started")
        
        # Get initial clipboard content
        try:
            self.last_content = pyperclip.paste()
        except Exception:
            self.last_content = ""
        
        while self.monitoring:
            try:
                # Check current clipboard content
                current_content = pyperclip.paste()
                
                # If content has changed, update history
                if current_content != self.last_content and current_content:
                    self._add_to_history(current_content, "text")
                    self.last_content = current_content
                
                # Sleep to avoid high CPU usage
                time.sleep(1.0)
                
            except Exception as e:
                logger.error(f"Error in clipboard monitor: {str(e)}")
                time.sleep(5.0)  # Sleep longer after an error
    
    def _add_to_history(self, content: Any, content_type: str) -> None:
        """
        Add content to clipboard history.
        
        Args:
            content: The content to add
            content_type: The type of content ('text' or 'image')
        """
        # Create history entry
        timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
        
        entry = {
            "timestamp": timestamp,
            "type": content_type,
            "content": content,
            "preview": self._generate_preview(content, content_type)
        }
        
        # Add to history
        self.clipboard_history.append(entry)
        
        # Trim history if needed
        while len(self.clipboard_history) > self.max_history:
            self.clipboard_history.pop(0)
        
        # Save history to memory
        self._save_history()
        
        logger.debug(f"Added {content_type} to clipboard history")
    
    def _generate_preview(self, content: Any, content_type: str) -> str:
        """
        Generate a preview of the content for display.
        
        Args:
            content: The content
            content_type: The type of content
            
        Returns:
            Preview string
        """
        if content_type == "text":
            if isinstance(content, str):
                # Truncate and format text
                if len(content) > 100:
                    return content[:97] + "..."
                return content
            return str(content)
        
        elif content_type == "image":
            return "[Image data]"
        
        return "[Unknown content]"
    
    def _image_to_base64(self, image: Image.Image) -> str:
        """
        Convert a PIL Image to base64 encoded string.
        
        Args:
            image: PIL Image
            
        Returns:
            Base64 encoded string
        """
        buffered = io.BytesIO()
        image.save(buffered, format="PNG")
        return base64.b64encode(buffered.getvalue()).decode('utf-8')
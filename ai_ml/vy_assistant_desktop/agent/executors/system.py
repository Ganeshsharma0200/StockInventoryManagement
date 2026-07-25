"""
System executor module.
Handles system-level commands like opening applications, taking screenshots, etc.
"""
import os
import subprocess
import logging
import platform
import time
import pyautogui
from typing import Dict, Any, Optional
from datetime import datetime

from ..memory import Memory

logger = logging.getLogger(__name__)

class SystemExecutor:
    """Executes system-level commands."""
    
    def __init__(self, memory: Memory):
        """
        Initialize the system executor.
        
        Args:
            memory: Memory instance for context and history
        """
        self.memory = memory
        self.screenshots_dir = os.path.join(os.path.expanduser("~"), "Documents", "AI_Assistant_Screenshots")
        
        # Create screenshots directory if it doesn't exist
        if not os.path.exists(self.screenshots_dir):
            os.makedirs(self.screenshots_dir)
    
    def open_app(self, app_name: str) -> Dict[str, Any]:
        """
        Open an application by name.
        
        Args:
            app_name: Name of the application to open
            
        Returns:
            Result dictionary
        """
        logger.info(f"Opening application: {app_name}")
        
        # Map of common application names to their executable paths
        app_map = {
            'chrome': 'chrome.exe',
            'google chrome': 'chrome.exe',
            'firefox': 'firefox.exe',
            'edge': 'msedge.exe',
            'microsoft edge': 'msedge.exe',
            'notepad': 'notepad.exe',
            'word': 'WINWORD.EXE',
            'excel': 'EXCEL.EXE',
            'powerpoint': 'POWERPNT.EXE',
            'outlook': 'OUTLOOK.EXE',
            'calculator': 'calc.exe',
            'paint': 'mspaint.exe',
            'file explorer': 'explorer.exe',
            'explorer': 'explorer.exe',
            'cmd': 'cmd.exe',
            'command prompt': 'cmd.exe',
            'powershell': 'powershell.exe',
            'vs code': 'code.exe',
            'visual studio code': 'code.exe'
        }
        
        # Normalize app name
        app_name_lower = app_name.lower()
        
        try:
            # Check if app is in our map
            if app_name_lower in app_map:
                executable = app_map[app_name_lower]
                subprocess.Popen(executable)
                return {"status": "success", "app": app_name}
            
            # Try to run the app directly
            else:
                subprocess.Popen(app_name)
                return {"status": "success", "app": app_name}
                
        except Exception as e:
            logger.error(f"Error opening app {app_name}: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Could not open {app_name}: {str(e)}"}
    
    def run_command(self, command: str) -> Dict[str, Any]:
        """
        Run a system command.
        
        Args:
            command: Command to run
            
        Returns:
            Result dictionary with command output
        """
        logger.info(f"Running system command: {command}")
        
        try:
            # Run command and capture output
            result = subprocess.run(
                command, 
                shell=True, 
                capture_output=True, 
                text=True,
                timeout=30  # 30 second timeout
            )
            
            # Check if command succeeded
            if result.returncode == 0:
                return {
                    "status": "success",
                    "output": result.stdout,
                    "returncode": result.returncode
                }
            else:
                return {
                    "status": "error",
                    "output": result.stdout,
                    "error": result.stderr,
                    "returncode": result.returncode
                }
                
        except subprocess.TimeoutExpired:
            logger.error(f"Command timed out: {command}")
            return {"status": "error", "message": "Command timed out after 30 seconds"}
            
        except Exception as e:
            logger.error(f"Error running command: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Error running command: {str(e)}"}
    
    def screenshot(self, region: Optional[Dict[str, int]] = None) -> Dict[str, Any]:
        """
        Take a screenshot of the screen or specified region.
        
        Args:
            region: Optional dictionary with keys 'left', 'top', 'width', 'height'
            
        Returns:
            Result dictionary with screenshot path
        """
        logger.info("Taking screenshot")
        
        try:
            # Generate unique filename
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"screenshot_{timestamp}.png"
            filepath = os.path.join(self.screenshots_dir, filename)
            
            # Take screenshot (of region if specified, otherwise full screen)
            if region:
                screenshot = pyautogui.screenshot(
                    region=(
                        region.get('left', 0),
                        region.get('top', 0),
                        region.get('width', 0),
                        region.get('height', 0)
                    )
                )
            else:
                screenshot = pyautogui.screenshot()
            
            # Save the screenshot
            screenshot.save(filepath)
            
            return {
                "status": "success",
                "path": filepath,
                "message": f"Screenshot saved to {filepath}"
            }
            
        except Exception as e:
            logger.error(f"Error taking screenshot: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Error taking screenshot: {str(e)}"}
    
    def get_system_info(self) -> Dict[str, Any]:
        """
        Get information about the system.
        
        Returns:
            Dictionary with system information
        """
        logger.info("Getting system information")
        
        try:
            return {
                "status": "success",
                "system": platform.system(),
                "platform": platform.platform(),
                "release": platform.release(),
                "version": platform.version(),
                "machine": platform.machine(),
                "processor": platform.processor(),
                "python_version": platform.python_version()
            }
            
        except Exception as e:
            logger.error(f"Error getting system info: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Error getting system info: {str(e)}"}
    
    def shutdown_computer(self, delay: int = 60) -> Dict[str, Any]:
        """
        Shutdown the computer with a delay.
        
        Args:
            delay: Delay in seconds before shutdown
            
        Returns:
            Result dictionary
        """
        logger.info(f"Initiating system shutdown with {delay} second delay")
        
        try:
            if platform.system() == 'Windows':
                os.system(f'shutdown /s /t {delay}')
                return {
                    "status": "success", 
                    "message": f"Computer will shutdown in {delay} seconds"
                }
            else:
                return {
                    "status": "error", 
                    "message": "Shutdown only supported on Windows"
                }
                
        except Exception as e:
            logger.error(f"Error shutting down: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Error shutting down: {str(e)}"}
    
    def cancel_shutdown(self) -> Dict[str, Any]:
        """
        Cancel a scheduled shutdown.
        
        Returns:
            Result dictionary
        """
        logger.info("Cancelling scheduled shutdown")
        
        try:
            if platform.system() == 'Windows':
                os.system('shutdown /a')
                return {"status": "success", "message": "Scheduled shutdown cancelled"}
            else:
                return {"status": "error", "message": "Cancel shutdown only supported on Windows"}
                
        except Exception as e:
            logger.error(f"Error cancelling shutdown: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Error cancelling shutdown: {str(e)}"}
    
    def lock_computer(self) -> Dict[str, Any]:
        """
        Lock the computer.
        
        Returns:
            Result dictionary
        """
        logger.info("Locking computer")
        
        try:
            if platform.system() == 'Windows':
                import ctypes
                ctypes.windll.user32.LockWorkStation()
                return {"status": "success", "message": "Computer locked"}
            else:
                return {"status": "error", "message": "Lock computer only supported on Windows"}
                
        except Exception as e:
            logger.error(f"Error locking computer: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Error locking computer: {str(e)}"}

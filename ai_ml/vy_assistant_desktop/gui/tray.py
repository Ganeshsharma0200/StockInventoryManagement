"""
System tray module.
Provides a system tray icon for controlling the AI desktop assistant.
"""
import os
import sys
import logging
import threading
import pystray
from PIL import Image, ImageDraw
from typing import Any, Callable, Dict, Optional

from agent.main import get_agent
from .main_window import show_main_window

logger = logging.getLogger(__name__)

class TrayApp:
    """System tray application for the AI desktop assistant."""
    
    def __init__(self):
        """Initialize the tray application."""
        self.agent = get_agent()
        self.icon = None
        self.main_window_visible = False
        self.main_window_thread = None
    
    def _create_image(self) -> Image.Image:
        """
        Create an icon image for the system tray.
        
        Returns:
            PIL Image object
        """
        # Create a simple icon (a filled circle)
        width = 64
        height = 64
        color = (0, 120, 212)  # Blue color
        
        image = Image.new('RGB', (width, height), color=(255, 255, 255))
        dc = ImageDraw.Draw(image)
        dc.ellipse((8, 8, width-8, height-8), fill=color)
        
        return image
    
    def _setup_menu(self) -> None:
        """Set up the tray icon menu."""
        self.icon = pystray.Icon(
            "ai_assistant",
            self._create_image(),
            "AI Desktop Assistant",
            menu=pystray.Menu(
                pystray.MenuItem("Open", self._on_open_clicked),
                pystray.MenuItem("About", self._on_about_clicked),
                pystray.MenuItem("Exit", self._on_exit_clicked)
            )
        )
    
    def _on_open_clicked(self, icon: pystray.Icon, item: pystray.MenuItem) -> None:
        """
        Handle click on 'Open' menu item.
        
        Args:
            icon: The tray icon
            item: The menu item that was clicked
        """
        logger.info("Open clicked in tray menu")
        
        if not self.main_window_visible:
            self.main_window_visible = True
            
            # Run main window in a separate thread
            self.main_window_thread = threading.Thread(
                target=self._run_main_window,
                daemon=True
            )
            self.main_window_thread.start()
    
    def _run_main_window(self) -> None:
        """Run the main window."""
        try:
            show_main_window(on_close_callback=self._on_main_window_closed)
        except Exception as e:
            logger.error(f"Error showing main window: {str(e)}", exc_info=True)
            self.main_window_visible = False
    
    def _on_main_window_closed(self) -> None:
        """Handle main window closed event."""
        self.main_window_visible = False
    
    def _on_about_clicked(self, icon: pystray.Icon, item: pystray.MenuItem) -> None:
        """
        Handle click on 'About' menu item.
        
        Args:
            icon: The tray icon
            item: The menu item that was clicked
        """
        logger.info("About clicked in tray menu")
        
        # Show about dialog
        import tkinter as tk
        from tkinter import messagebox
        
        root = tk.Tk()
        root.withdraw()  # Hide the root window
        
        messagebox.showinfo(
            "About AI Desktop Assistant",
            "AI Desktop Assistant\n"
            "Version 1.0.0\n\n"
            "A Windows-based AI assistant that interprets natural language "
            "commands to automate tasks across applications."
        )
        
        root.destroy()
    
    def _on_exit_clicked(self, icon: pystray.Icon, item: pystray.MenuItem) -> None:
        """
        Handle click on 'Exit' menu item.
        
        Args:
            icon: The tray icon
            item: The menu item that was clicked
        """
        logger.info("Exit clicked in tray menu")
        
        # Stop the agent
        self.agent.stop()
        
        # Stop the icon
        icon.stop()
        
        # Exit the application
        sys.exit(0)
    
    def run(self) -> None:
        """Run the tray application."""
        logger.info("Starting tray application")
        
        # Start the agent
        self.agent.start()
        
        # Set up the menu
        self._setup_menu()
        
        # Run the icon
        self.icon.run()

def run_tray_app() -> None:
    """Run the tray application."""
    app = TrayApp()
    app.run()

"""
Main window module.
Provides a GUI for interacting with the AI desktop assistant.
"""
import os
import sys
import threading
import logging
import tkinter as tk
from tkinter import ttk, scrolledtext
from typing import Any, Callable, Dict, Optional, List

from agent.main import get_agent
from agent.config import UI_WINDOW_WIDTH, UI_WINDOW_HEIGHT, UI_THEME, UI_FONT_SIZE

logger = logging.getLogger(__name__)

class MainWindow:
    """Main window for the AI desktop assistant."""
    
    def __init__(self, root: tk.Tk, on_close_callback: Optional[Callable[[], None]] = None):
        """
        Initialize the main window.
        
        Args:
            root: Tkinter root window
            on_close_callback: Optional callback to call when the window is closed
        """
        self.root = root
        self.agent = get_agent()
        self.on_close_callback = on_close_callback
        
        self._setup_ui()
        
        # Start processing thread
        self.processing = False
        self.processing_thread = None
    
    def _setup_ui(self) -> None:
        """Set up the user interface."""
        self.root.title("AI Desktop Assistant")
        self.root.geometry(f"{UI_WINDOW_WIDTH}x{UI_WINDOW_HEIGHT}")
        
        # Handle window close
        self.root.protocol("WM_DELETE_WINDOW", self._on_close)
        
        # Set theme
        self._apply_theme()
        
        # Create main frame
        main_frame = ttk.Frame(self.root, padding=10)
        main_frame.pack(fill=tk.BOTH, expand=True)
        
        # Create output frame
        output_frame = ttk.LabelFrame(main_frame, text="Assistant Output", padding=5)
        output_frame.pack(fill=tk.BOTH, expand=True, padx=5, pady=5)
        
        # Create output text widget
        self.output_text = scrolledtext.ScrolledText(
            output_frame, wrap=tk.WORD, width=60, height=15, font=('TkDefaultFont', UI_FONT_SIZE)
        )
        self.output_text.pack(fill=tk.BOTH, expand=True, padx=5, pady=5)
        self.output_text.config(state=tk.DISABLED)
        
        # Create input frame
        input_frame = ttk.Frame(main_frame, padding=5)
        input_frame.pack(fill=tk.X, padx=5, pady=5)
        
        # Create input label
        input_label = ttk.Label(input_frame, text="Enter command:")
        input_label.pack(side=tk.LEFT, padx=5)
        
        # Create input entry
        self.input_entry = ttk.Entry(input_frame, width=50, font=('TkDefaultFont', UI_FONT_SIZE))
        self.input_entry.pack(side=tk.LEFT, fill=tk.X, expand=True, padx=5)
        self.input_entry.bind("<Return>", self._on_send)
        self.input_entry.focus_set()
        
        # Create send button
        self.send_button = ttk.Button(input_frame, text="Send", command=self._on_send)
        self.send_button.pack(side=tk.RIGHT, padx=5)
        
        # Create status bar
        self.status_var = tk.StringVar()
        self.status_var.set("Ready")
        self.status_bar = ttk.Label(self.root, textvariable=self.status_var, relief=tk.SUNKEN, anchor=tk.W)
        self.status_bar.pack(side=tk.BOTTOM, fill=tk.X)
        
        # Add initial message
        self._append_to_output("Welcome to AI Desktop Assistant!\n")
        self._append_to_output("Type a command and press Enter to interact with your desktop.\n")
        self._append_to_output("Examples:\n")
        self._append_to_output("- Open Chrome\n")
        self._append_to_output("- Search for Python tutorials on Google\n")
        self._append_to_output("- Take a screenshot\n")
        self._append_to_output("- Click on the Start menu\n")
        self._append_to_output("- Type Hello World\n")
    
    def _apply_theme(self) -> None:
        """Apply UI theme."""
        style = ttk.Style()
        
        if UI_THEME == 'dark':
            # Apply dark theme
            self.root.configure(bg='#2d2d2d')
            style.configure('TFrame', background='#2d2d2d')
            style.configure('TLabel', background='#2d2d2d', foreground='#ffffff')
            style.configure('TLabelframe', background='#2d2d2d', foreground='#ffffff')
            style.configure('TLabelframe.Label', background='#2d2d2d', foreground='#ffffff')
            style.configure('TButton', background='#2d2d2d', foreground='#ffffff')
        elif UI_THEME == 'light':
            # Apply light theme
            self.root.configure(bg='#f0f0f0')
            style.configure('TFrame', background='#f0f0f0')
            style.configure('TLabel', background='#f0f0f0', foreground='#000000')
            style.configure('TLabelframe', background='#f0f0f0', foreground='#000000')
            style.configure('TLabelframe.Label', background='#f0f0f0', foreground='#000000')
            style.configure('TButton', background='#f0f0f0', foreground='#000000')
    
    def _append_to_output(self, text: str) -> None:
        """
        Append text to the output widget.
        
        Args:
            text: Text to append
        """
        self.output_text.config(state=tk.NORMAL)
        self.output_text.insert(tk.END, text)
        self.output_text.see(tk.END)  # Scroll to the end
        self.output_text.config(state=tk.DISABLED)
    
    def _on_send(self, event: Optional[tk.Event] = None) -> None:
        """
        Handle send button click or Enter key press.
        
        Args:
            event: Optional Tkinter event
        """
        # Get command text
        command = self.input_entry.get().strip()
        
        if not command:
            return
        
        # Clear input
        self.input_entry.delete(0, tk.END)
        
        # Display command
        self._append_to_output(f"\n> {command}\n")
        
        # Disable UI during processing
        self._set_processing(True)
        
        # Process command in a separate thread
        self.processing_thread = threading.Thread(
            target=self._process_command,
            args=(command,),
            daemon=True
        )
        self.processing_thread.start()
    
    def _process_command(self, command: str) -> None:
        """
        Process a command.
        
        Args:
            command: Command to process
        """
        try:
            # Update status
            self.status_var.set("Processing command...")
            
            # Process the command
            result = self.agent.process_command(command)
            
            # Update UI with result
            self.root.after(0, self._update_ui_with_result, result)
            
        except Exception as e:
            logger.error(f"Error processing command: {str(e)}", exc_info=True)
            # Update UI with error
            self.root.after(0, self._update_ui_with_error, str(e))
        
        finally:
            # Enable UI after processing
            self.root.after(0, lambda: self._set_processing(False))
    
    def _update_ui_with_result(self, result: Dict[str, Any]) -> None:
        """
        Update UI with command result.
        
        Args:
            result: Command result
        """
        if result.get('success', False):
            self._append_to_output(f"✓ {result.get('message', 'Command executed successfully')}\n")
            self.status_var.set("Ready")
        else:
            self._append_to_output(f"❌ {result.get('message', 'Command failed')}\n")
            self.status_var.set("Error occurred")
    
    def _update_ui_with_error(self, error_message: str) -> None:
        """
        Update UI with error message.
        
        Args:
            error_message: Error message
        """
        self._append_to_output(f"❌ Error: {error_message}\n")
        self.status_var.set("Error occurred")
    
    def _set_processing(self, processing: bool) -> None:
        """
        Set the processing state and update UI accordingly.
        
        Args:
            processing: Whether a command is being processed
        """
        self.processing = processing
        
        if processing:
            self.send_button.config(state=tk.DISABLED)
            self.input_entry.config(state=tk.DISABLED)
        else:
            self.send_button.config(state=tk.NORMAL)
            self.input_entry.config(state=tk.NORMAL)
            self.input_entry.focus_set()
    
    def _on_close(self) -> None:
        """Handle window close event."""
        logger.info("Main window closing")
        
        # Call the close callback if provided
        if self.on_close_callback:
            self.on_close_callback()
        
        # Destroy the window
        self.root.destroy()

def show_main_window(on_close_callback: Optional[Callable[[], None]] = None) -> None:
    """
    Show the main window.
    
    Args:
        on_close_callback: Optional callback to call when the window is closed
    """
    root = tk.Tk()
    app = MainWindow(root, on_close_callback)
    root.mainloop()

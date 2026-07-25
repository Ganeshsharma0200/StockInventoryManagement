"""
Windows AI Desktop Assistant
A standalone executable application for Windows that provides AI-powered desktop automation.
"""
import os
import sys
import logging
import json
import time
import threading
import tkinter as tk
from tkinter import ttk, messagebox
import datetime
import base64
from PIL import Image, ImageTk, ImageGrab
import pyautogui
from openai import OpenAI
import keyboard
import win32gui
import win32con
import win32api
import ctypes
import webbrowser
import tempfile
import pickle

# Set up logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler("assistant.log"),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

# Check for OpenAI API key
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY")
if not OPENAI_API_KEY:
    logger.warning("OpenAI API key not found in environment. Will prompt user for key.")

class VisualAssistant:
    """Main assistant class that coordinates all functionality."""
    
    def __init__(self):
        self.api_key = OPENAI_API_KEY
        self.openai_client = None
        
        # Initialize default settings
        self.settings = {
            "always_on_top": True,
            "trigger_phrase_required": True,
            "trigger_phrases": ["Hey Vy", "Vy", "Assistant"],
            "default_trigger": "Hey Vy",
            "preferred_language": "en",
            "theme": "dark",
            "opacity": 0.9,
            "startup_position": "center-top",
            "ambiguity_threshold": 0.5,
            "learning_enabled": True
        }
        
        # Command history
        self.command_history = []
        
        # Initialize OpenAI client if we have a key
        if self.api_key:
            self.openai_client = OpenAI(api_key=self.api_key)
        
        # User data storage
        self.user_data = {}
        
        # Load settings and data from disk
        self.load_settings()
        self.load_user_data()
        
        # UI elements
        self.root = None
        self.main_window = None
        self.feedback_window = None
        self.settings_window = None
        
        # System tray icon
        self.tray_icon = None
        
        # Currently processed command
        self.current_command = None
        
        # State flags
        self.listening = False
        self.processing = False
        
        # Initialize UI
        self.setup_ui()
    
    def load_settings(self):
        """Load settings from disk."""
        try:
            if os.path.exists("assistant_settings.json"):
                with open("assistant_settings.json", "r") as f:
                    saved_settings = json.load(f)
                    self.settings.update(saved_settings)
                    logger.info("Settings loaded from file")
        except Exception as e:
            logger.error(f"Error loading settings: {str(e)}")
    
    def save_settings(self):
        """Save settings to disk."""
        try:
            with open("assistant_settings.json", "w") as f:
                json.dump(self.settings, f, indent=2)
                logger.info("Settings saved to file")
        except Exception as e:
            logger.error(f"Error saving settings: {str(e)}")
    
    def load_user_data(self):
        """Load user data from disk."""
        try:
            if os.path.exists("assistant_data.pkl"):
                with open("assistant_data.pkl", "rb") as f:
                    self.user_data = pickle.load(f)
                    logger.info("User data loaded from file")
                    
                    # Initialize command history if not present
                    if "command_history" not in self.user_data:
                        self.user_data["command_history"] = []
                    
                    self.command_history = self.user_data["command_history"]
        except Exception as e:
            logger.error(f"Error loading user data: {str(e)}")
            
            # Initialize with empty data
            self.user_data = {
                "command_history": [],
                "learned_commands": {},
                "custom_shortcuts": {},
                "preferences": {}
            }
            self.command_history = self.user_data["command_history"]
    
    def save_user_data(self):
        """Save user data to disk."""
        try:
            # Update command history in user data
            self.user_data["command_history"] = self.command_history
            
            with open("assistant_data.pkl", "wb") as f:
                pickle.dump(self.user_data, f)
                logger.info("User data saved to file")
        except Exception as e:
            logger.error(f"Error saving user data: {str(e)}")
    
    def setup_ui(self):
        """Set up the user interface."""
        self.root = tk.Tk()
        self.root.title("Vy AI Assistant")
        self.root.geometry("600x50")
        
        # Make window stay on top if configured
        if self.settings["always_on_top"]:
            self.root.attributes("-topmost", True)
        
        # Remove standard window decorations
        self.root.overrideredirect(True)
        
        # Set window transparency/opacity
        self.root.attributes("-alpha", self.settings["opacity"])
        
        # Set window position based on settings
        self.position_window()
        
        # Set dark theme if configured
        if self.settings["theme"] == "dark":
            bg_color = "#333333"
            fg_color = "#FFFFFF"
            entry_bg = "#555555"
            button_bg = "#4A90E2"
        else:
            bg_color = "#F5F5F5"
            fg_color = "#333333"
            entry_bg = "#FFFFFF"
            button_bg = "#4A90E2"
        
        # Configure the main frame
        main_frame = tk.Frame(self.root, bg=bg_color, padx=10, pady=10)
        main_frame.pack(fill=tk.BOTH, expand=True)
        
        # Make the window draggable
        main_frame.bind("<ButtonPress-1>", self.start_drag)
        main_frame.bind("<B1-Motion>", self.on_drag)
        
        # Add a rounded search-bar style entry
        self.command_var = tk.StringVar()
        self.command_entry = tk.Entry(
            main_frame, 
            textvariable=self.command_var,
            font=("Segoe UI", 12),
            bg=entry_bg,
            fg=fg_color,
            insertbackground=fg_color,
            relief=tk.FLAT,
            bd=0
        )
        
        # Create a frame for buttons
        button_frame = tk.Frame(main_frame, bg=bg_color)
        button_frame.pack(side=tk.RIGHT, padx=(10, 0))
        
        # Add the submit button with a green arrow icon
        self.submit_button = tk.Button(
            button_frame,
            text="↑",
            font=("Segoe UI", 12),
            bg="#57A84C",
            fg="white",
            relief=tk.FLAT,
            command=self.process_command,
            width=2
        )
        self.submit_button.pack(side=tk.LEFT, padx=(0, 5))
        
        # Add history button
        self.history_button = tk.Button(
            button_frame,
            text="↺",
            font=("Segoe UI", 12),
            bg=button_bg,
            fg="white",
            relief=tk.FLAT,
            command=self.show_history,
            width=2
        )
        self.history_button.pack(side=tk.LEFT, padx=(0, 5))
        
        # Add settings button
        self.settings_button = tk.Button(
            button_frame,
            text="⚙",
            font=("Segoe UI", 12),
            bg=button_bg,
            fg="white",
            relief=tk.FLAT,
            command=self.show_settings,
            width=2
        )
        self.settings_button.pack(side=tk.LEFT)
        
        # Pack the entry
        self.command_entry.pack(side=tk.LEFT, fill=tk.BOTH, expand=True, ipady=5)
        
        # Set a placeholder text
        self.command_entry.insert(0, "What do you want Vy to do?")
        self.command_entry.bind("<FocusIn>", self.on_entry_focus_in)
        self.command_entry.bind("<FocusOut>", self.on_entry_focus_out)
        
        # Add key bindings
        self.command_entry.bind("<Return>", lambda event: self.process_command())
        self.command_entry.bind("<Escape>", lambda event: self.minimize_window())
        
        # Close button
        close_button = tk.Button(
            main_frame,
            text="✕",
            font=("Segoe UI", 8),
            bg=bg_color,
            fg=fg_color,
            relief=tk.FLAT,
            command=self.minimize_window,
            width=2,
            padx=0,
            pady=0
        )
        close_button.place(x=0, y=0)
        
        # Set focus on entry
        self.command_entry.focus_set()
        
        # Set up system tray icon
        self.setup_tray_icon()
        
        # Initialize hotkey for showing the window (Ctrl+Alt+Space)
        keyboard.add_hotkey('ctrl+alt+space', self.show_window)
        
        # Protocol for window close
        self.root.protocol("WM_DELETE_WINDOW", self.on_close)
        
        # Start minimized
        self.minimize_window()
    
    def position_window(self):
        """Position the window based on settings."""
        screen_width = self.root.winfo_screenwidth()
        screen_height = self.root.winfo_screenheight()
        window_width = 600
        window_height = 50
        
        position = self.settings["startup_position"]
        
        if position == "center":
            x = (screen_width - window_width) // 2
            y = (screen_height - window_height) // 2
        elif position == "center-top":
            x = (screen_width - window_width) // 2
            y = screen_height // 6
        elif position == "top-left":
            x = 10
            y = 10
        elif position == "top-right":
            x = screen_width - window_width - 10
            y = 10
        else:  # Default to center-top
            x = (screen_width - window_width) // 2
            y = screen_height // 6
        
        self.root.geometry(f"{window_width}x{window_height}+{x}+{y}")
    
    def setup_tray_icon(self):
        """Set up system tray icon."""
        try:
            import pystray
            from PIL import Image, ImageDraw
            
            # Create a simple icon
            icon_image = Image.new('RGB', (64, 64), color='#4A90E2')
            draw = ImageDraw.Draw(icon_image)
            draw.ellipse((10, 10, 54, 54), fill='white')
            draw.text((25, 25), "Vy", fill='#4A90E2')
            
            # Define tray menu
            menu = (
                pystray.MenuItem('Show', self.show_window),
                pystray.MenuItem('Settings', self.show_settings),
                pystray.MenuItem('Exit', self.exit_app)
            )
            
            # Create tray icon
            self.tray_icon = pystray.Icon("Vy AI Assistant", icon_image, "Vy AI Assistant", menu)
            
            # Run in thread to not block main thread
            threading.Thread(target=self.tray_icon.run, daemon=True).start()
            
            logger.info("System tray icon initialized")
        except Exception as e:
            logger.error(f"Error setting up tray icon: {str(e)}")
            self.tray_icon = None
    
    def start_drag(self, event):
        """Start window dragging."""
        self.x = event.x
        self.y = event.y
    
    def on_drag(self, event):
        """Handle window dragging."""
        deltax = event.x - self.x
        deltay = event.y - self.y
        x = self.root.winfo_x() + deltax
        y = self.root.winfo_y() + deltay
        self.root.geometry(f"+{x}+{y}")
    
    def on_entry_focus_in(self, event):
        """Handle entry focus in - clear placeholder text."""
        if self.command_entry.get() == "What do you want Vy to do?":
            self.command_entry.delete(0, tk.END)
    
    def on_entry_focus_out(self, event):
        """Handle entry focus out - restore placeholder text if empty."""
        if not self.command_entry.get():
            self.command_entry.insert(0, "What do you want Vy to do?")
    
    def show_window(self):
        """Show the main window."""
        self.root.deiconify()
        self.root.attributes("-topmost", True)
        self.root.lift()
        self.command_entry.focus_set()
        
        # Reset topmost if not configured
        if not self.settings["always_on_top"]:
            self.root.after(1000, lambda: self.root.attributes("-topmost", False))
    
    def minimize_window(self):
        """Minimize the window to system tray."""
        self.root.withdraw()
    
    def on_close(self):
        """Handle window close event."""
        self.minimize_window()
    
    def exit_app(self):
        """Exit the application completely."""
        # Save settings and user data
        self.save_settings()
        self.save_user_data()
        
        # Clean up tray icon if it exists
        if self.tray_icon:
            self.tray_icon.stop()
        
        # Stop any background tasks
        
        # Exit the application
        self.root.destroy()
        os._exit(0)
    
    def show_history(self):
        """Show command history window."""
        history_window = tk.Toplevel(self.root)
        history_window.title("Command History")
        history_window.geometry("500x400")
        
        # Make it stay on top
        history_window.transient(self.root)
        history_window.grab_set()
        
        # Style based on theme
        if self.settings["theme"] == "dark":
            bg_color = "#333333"
            fg_color = "#FFFFFF"
        else:
            bg_color = "#F5F5F5"
            fg_color = "#333333"
        
        history_window.configure(bg=bg_color)
        
        # Create a frame for the history list
        frame = tk.Frame(history_window, bg=bg_color)
        frame.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)
        
        # Add a heading
        tk.Label(
            frame, 
            text="Recent Commands", 
            font=("Segoe UI", 14, "bold"),
            bg=bg_color,
            fg=fg_color
        ).pack(anchor="w", pady=(0, 10))
        
        # Create a scrollable list of history items
        history_frame = tk.Frame(frame, bg=bg_color)
        history_frame.pack(fill=tk.BOTH, expand=True)
        
        # Scrollbar
        scrollbar = tk.Scrollbar(history_frame)
        scrollbar.pack(side=tk.RIGHT, fill=tk.Y)
        
        # List of history items
        history_list = tk.Listbox(
            history_frame,
            bg=bg_color,
            fg=fg_color,
            font=("Segoe UI", 10),
            selectbackground="#4A90E2",
            selectforeground="white",
            relief=tk.FLAT,
            bd=0,
            height=15,
            yscrollcommand=scrollbar.set
        )
        history_list.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)
        scrollbar.config(command=history_list.yview)
        
        # Populate the list with history items
        for item in reversed(self.command_history[-20:]):  # Show last 20 items
            history_list.insert(tk.END, f"{item['command']}")
        
        # Add button to use selected command
        def use_selected_command():
            selection = history_list.curselection()
            if selection:
                index = selection[0]
                command = history_list.get(index)
                self.command_var.set(command)
                history_window.destroy()
                self.command_entry.focus_set()
        
        button_frame = tk.Frame(frame, bg=bg_color)
        button_frame.pack(fill=tk.X, pady=10)
        
        tk.Button(
            button_frame,
            text="Use Selected Command",
            bg="#4A90E2",
            fg="white",
            relief=tk.FLAT,
            command=use_selected_command
        ).pack(side=tk.RIGHT)
        
        # Double-click behavior
        history_list.bind("<Double-Button-1>", lambda event: use_selected_command())
    
    def show_settings(self):
        """Show settings window."""
        # Avoid multiple settings windows
        if self.settings_window is not None and self.settings_window.winfo_exists():
            self.settings_window.lift()
            return
            
        self.settings_window = tk.Toplevel(self.root)
        self.settings_window.title("Settings")
        self.settings_window.geometry("500x600")
        
        # Make it stay on top
        self.settings_window.transient(self.root)
        self.settings_window.grab_set()
        
        # Style based on theme
        if self.settings["theme"] == "dark":
            bg_color = "#333333"
            fg_color = "#FFFFFF"
            entry_bg = "#555555"
        else:
            bg_color = "#F5F5F5"
            fg_color = "#333333"
            entry_bg = "#FFFFFF"
        
        self.settings_window.configure(bg=bg_color)
        
        # Create a notebook for tabs
        notebook = ttk.Notebook(self.settings_window)
        notebook.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)
        
        # Style for the notebook
        style = ttk.Style()
        style.configure("TNotebook", background=bg_color)
        style.configure("TNotebook.Tab", background=bg_color, foreground=fg_color)
        style.map("TNotebook.Tab", background=[("selected", "#4A90E2")], foreground=[("selected", "white")])
        
        # General settings tab
        general_tab = ttk.Frame(notebook)
        notebook.add(general_tab, text="General")
        
        general_frame = tk.Frame(general_tab, bg=bg_color, padx=10, pady=10)
        general_frame.pack(fill=tk.BOTH, expand=True)
        
        # Always on top option
        always_on_top_var = tk.BooleanVar(value=self.settings["always_on_top"])
        tk.Checkbutton(
            general_frame,
            text="Always on top",
            bg=bg_color,
            fg=fg_color,
            selectcolor=entry_bg,
            variable=always_on_top_var
        ).grid(row=0, column=0, sticky="w", pady=5)
        
        # Theme selection
        tk.Label(
            general_frame,
            text="Theme:",
            bg=bg_color,
            fg=fg_color
        ).grid(row=1, column=0, sticky="w", pady=5)
        
        theme_var = tk.StringVar(value=self.settings["theme"])
        theme_options = ttk.Combobox(
            general_frame,
            values=["light", "dark"],
            textvariable=theme_var,
            state="readonly",
            width=10
        )
        theme_options.grid(row=1, column=1, sticky="w", pady=5)
        
        # Opacity slider
        tk.Label(
            general_frame,
            text="Opacity:",
            bg=bg_color,
            fg=fg_color
        ).grid(row=2, column=0, sticky="w", pady=5)
        
        opacity_var = tk.DoubleVar(value=self.settings["opacity"])
        opacity_slider = tk.Scale(
            general_frame,
            from_=0.5,
            to=1.0,
            resolution=0.05,
            orient=tk.HORIZONTAL,
            variable=opacity_var,
            bg=bg_color,
            fg=fg_color,
            highlightthickness=0
        )
        opacity_slider.grid(row=2, column=1, sticky="we", pady=5)
        
        # Window position
        tk.Label(
            general_frame,
            text="Window Position:",
            bg=bg_color,
            fg=fg_color
        ).grid(row=3, column=0, sticky="w", pady=5)
        
        position_var = tk.StringVar(value=self.settings["startup_position"])
        position_options = ttk.Combobox(
            general_frame,
            values=["center", "center-top", "top-left", "top-right"],
            textvariable=position_var,
            state="readonly",
            width=10
        )
        position_options.grid(row=3, column=1, sticky="w", pady=5)
        
        # Trigger phrases tab
        triggers_tab = ttk.Frame(notebook)
        notebook.add(triggers_tab, text="Trigger Phrases")
        
        triggers_frame = tk.Frame(triggers_tab, bg=bg_color, padx=10, pady=10)
        triggers_frame.pack(fill=tk.BOTH, expand=True)
        
        # Require trigger phrases option
        trigger_required_var = tk.BooleanVar(value=self.settings["trigger_phrase_required"])
        tk.Checkbutton(
            triggers_frame,
            text="Require trigger phrase",
            bg=bg_color,
            fg=fg_color,
            selectcolor=entry_bg,
            variable=trigger_required_var
        ).grid(row=0, column=0, columnspan=2, sticky="w", pady=5)
        
        # Default trigger phrase
        tk.Label(
            triggers_frame,
            text="Default Trigger:",
            bg=bg_color,
            fg=fg_color
        ).grid(row=1, column=0, sticky="w", pady=5)
        
        default_trigger_var = tk.StringVar(value=self.settings["default_trigger"])
        default_trigger_entry = tk.Entry(
            triggers_frame,
            textvariable=default_trigger_var,
            bg=entry_bg,
            fg=fg_color,
            insertbackground=fg_color,
            width=20
        )
        default_trigger_entry.grid(row=1, column=1, sticky="w", pady=5)
        
        # List of trigger phrases
        tk.Label(
            triggers_frame,
            text="Trigger Phrases:",
            bg=bg_color,
            fg=fg_color
        ).grid(row=2, column=0, sticky="w", pady=5)
        
        # Scrollable listbox for triggers
        triggers_listbox_frame = tk.Frame(triggers_frame, bg=bg_color)
        triggers_listbox_frame.grid(row=3, column=0, columnspan=2, sticky="nsew", pady=5)
        
        triggers_scrollbar = tk.Scrollbar(triggers_listbox_frame)
        triggers_scrollbar.pack(side=tk.RIGHT, fill=tk.Y)
        
        triggers_listbox = tk.Listbox(
            triggers_listbox_frame,
            bg=entry_bg,
            fg=fg_color,
            selectbackground="#4A90E2",
            height=6,
            yscrollcommand=triggers_scrollbar.set
        )
        triggers_listbox.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)
        triggers_scrollbar.config(command=triggers_listbox.yview)
        
        # Populate triggers list
        for trigger in self.settings["trigger_phrases"]:
            triggers_listbox.insert(tk.END, trigger)
        
        # Add/remove trigger controls
        triggers_control_frame = tk.Frame(triggers_frame, bg=bg_color)
        triggers_control_frame.grid(row=4, column=0, columnspan=2, sticky="w", pady=5)
        
        new_trigger_var = tk.StringVar()
        new_trigger_entry = tk.Entry(
            triggers_control_frame,
            textvariable=new_trigger_var,
            bg=entry_bg,
            fg=fg_color,
            insertbackground=fg_color,
            width=20
        )
        new_trigger_entry.pack(side=tk.LEFT, padx=(0, 5))
        
        def add_trigger():
            trigger = new_trigger_var.get().strip()
            if trigger and trigger not in self.settings["trigger_phrases"]:
                triggers_listbox.insert(tk.END, trigger)
                new_trigger_var.set("")
        
        def remove_trigger():
            selection = triggers_listbox.curselection()
            if selection:
                triggers_listbox.delete(selection[0])
        
        tk.Button(
            triggers_control_frame,
            text="Add",
            bg="#4A90E2",
            fg="white",
            relief=tk.FLAT,
            command=add_trigger
        ).pack(side=tk.LEFT, padx=(0, 5))
        
        tk.Button(
            triggers_control_frame,
            text="Remove",
            bg="#E24A4A",
            fg="white",
            relief=tk.FLAT,
            command=remove_trigger
        ).pack(side=tk.LEFT)
        
        # Language settings tab
        language_tab = ttk.Frame(notebook)
        notebook.add(language_tab, text="Language")
        
        language_frame = tk.Frame(language_tab, bg=bg_color, padx=10, pady=10)
        language_frame.pack(fill=tk.BOTH, expand=True)
        
        # Preferred language dropdown
        tk.Label(
            language_frame,
            text="Preferred Language:",
            bg=bg_color,
            fg=fg_color
        ).grid(row=0, column=0, sticky="w", pady=5)
        
        language_var = tk.StringVar(value=self.settings["preferred_language"])
        language_options = ttk.Combobox(
            language_frame,
            values=["en", "es", "fr", "de", "zh", "ja", "ru"],
            textvariable=language_var,
            state="readonly",
            width=10
        )
        language_options.grid(row=0, column=1, sticky="w", pady=5)
        
        # Language labels
        languages = {
            "en": "English",
            "es": "Spanish (Español)",
            "fr": "French (Français)",
            "de": "German (Deutsch)",
            "zh": "Chinese (中文)",
            "ja": "Japanese (日本語)",
            "ru": "Russian (Русский)"
        }
        
        # Show language name when selected
        def on_language_select(event):
            lang_code = language_var.get()
            if lang_code in languages:
                language_label.config(text=languages[lang_code])
        
        language_options.bind("<<ComboboxSelected>>", on_language_select)
        
        language_label = tk.Label(
            language_frame,
            text=languages.get(self.settings["preferred_language"], "English"),
            bg=bg_color,
            fg=fg_color
        )
        language_label.grid(row=0, column=2, sticky="w", padx=(10, 0), pady=5)
        
        # API tab
        api_tab = ttk.Frame(notebook)
        notebook.add(api_tab, text="API")
        
        api_frame = tk.Frame(api_tab, bg=bg_color, padx=10, pady=10)
        api_frame.pack(fill=tk.BOTH, expand=True)
        
        # OpenAI API key
        tk.Label(
            api_frame,
            text="OpenAI API Key:",
            bg=bg_color,
            fg=fg_color
        ).grid(row=0, column=0, sticky="w", pady=5)
        
        api_key_var = tk.StringVar(value="●●●●●●●●●●●●●●●●" if self.api_key else "")
        api_key_entry = tk.Entry(
            api_frame,
            textvariable=api_key_var,
            bg=entry_bg,
            fg=fg_color,
            insertbackground=fg_color,
            width=30,
            show="●"
        )
        api_key_entry.grid(row=0, column=1, sticky="w", pady=5)
        
        # If no API key, show normal text for input
        if not self.api_key:
            api_key_entry.config(show="")
        
        # Save button
        def save_settings():
            try:
                # Update settings
                self.settings["always_on_top"] = always_on_top_var.get()
                self.settings["theme"] = theme_var.get()
                self.settings["opacity"] = opacity_var.get()
                self.settings["startup_position"] = position_var.get()
                self.settings["trigger_phrase_required"] = trigger_required_var.get()
                self.settings["default_trigger"] = default_trigger_var.get()
                self.settings["preferred_language"] = language_var.get()
                
                # Update trigger phrases
                self.settings["trigger_phrases"] = list(triggers_listbox.get(0, tk.END))
                
                # Check API key
                new_api_key = api_key_var.get()
                if new_api_key and new_api_key != "●●●●●●●●●●●●●●●●":
                    self.api_key = new_api_key
                    self.openai_client = OpenAI(api_key=self.api_key)
                    messagebox.showinfo("API Key", "API key has been updated.")
                
                # Save settings to disk
                self.save_settings()
                
                # Apply settings to UI
                self.root.attributes("-alpha", self.settings["opacity"])
                self.root.attributes("-topmost", self.settings["always_on_top"])
                
                # Close settings window
                self.settings_window.destroy()
                
                # Show a success message
                messagebox.showinfo("Settings", "Settings have been saved successfully.")
            except Exception as e:
                messagebox.showerror("Error", f"Failed to save settings: {str(e)}")
        
        # Buttons frame
        buttons_frame = tk.Frame(self.settings_window, bg=bg_color, pady=10)
        buttons_frame.pack(fill=tk.X, side=tk.BOTTOM, padx=10)
        
        tk.Button(
            buttons_frame,
            text="Save",
            bg="#4A90E2",
            fg="white",
            relief=tk.FLAT,
            command=save_settings,
            width=10
        ).pack(side=tk.RIGHT, padx=(5, 0))
        
        tk.Button(
            buttons_frame,
            text="Cancel",
            bg="#999999",
            fg="white",
            relief=tk.FLAT,
            command=self.settings_window.destroy,
            width=10
        ).pack(side=tk.RIGHT)
    
    def check_trigger_phrase(self, command):
        """Check if command starts with a trigger phrase."""
        if not self.settings["trigger_phrase_required"]:
            return True, command
            
        # Check if command starts with any trigger phrase
        for trigger in self.settings["trigger_phrases"]:
            if command.lower().startswith(trigger.lower()):
                # Remove the trigger phrase
                clean_command = command[len(trigger):].strip()
                return True, clean_command
        
        # No trigger phrase found
        return False, command
    
    def process_command(self):
        """Process the user's command."""
        # Get command text
        command = self.command_var.get()
        
        # Skip if it's empty or the placeholder
        if not command or command == "What do you want Vy to do?":
            return
        
        # Make sure we have an API key
        if not self.api_key:
            messagebox.showerror("API Key Required", "Please configure your OpenAI API key in the settings.")
            self.show_settings()
            return
            
        # Check for trigger phrase if required
        has_trigger, clean_command = self.check_trigger_phrase(command)
        if not has_trigger:
            messagebox.showinfo("Trigger Phrase Required", 
                               f"Please start your command with a trigger phrase like '{self.settings['default_trigger']}'")
            return
            
        # If command is empty after removing trigger, ask for a command
        if not clean_command:
            messagebox.showinfo("Command Required", "Please provide a command after the trigger phrase.")
            return
        
        # Store current command
        self.current_command = clean_command
        
        # Clear entry
        self.command_var.set("")
        
        # Add to history
        timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        history_entry = {
            "timestamp": timestamp,
            "command": command,
            "processed_command": clean_command
        }
        self.command_history.append(history_entry)
        
        # Save history
        self.save_user_data()
        
        # Process in background thread to keep UI responsive
        threading.Thread(target=self._process_command_thread, daemon=True).start()
        
        # Minimize window after sending command
        self.minimize_window()
    
    def _process_command_thread(self):
        """Process the command in a background thread."""
        try:
            # Set processing flag
            self.processing = True
            
            # Take a screenshot first for context
            screenshot = None
            try:
                screenshot = ImageGrab.grab()
            except Exception as e:
                logger.error(f"Error taking screenshot: {str(e)}")
            
            # Analyze the command with OpenAI
            prompt = f"""
            You are Vy, an AI desktop assistant that can help with Windows tasks.
            The user has asked you to: "{self.current_command}"
            
            Analyze this request and determine what actions I should take to help the user.
            
            Respond with a JSON object containing:
            1. "action_type": The type of action to take (automation, system, information)
            2. "description": A description of what you'll do
            3. "steps": An array of steps to execute this command
            
            For example, if the user asks to open Chrome, respond with:
            {{
                "action_type": "system",
                "description": "I'll open Google Chrome for you",
                "steps": [
                    {{ "type": "launch_app", "app_name": "chrome" }}
                ]
            }}
            
            Focus on practical, executable actions on a Windows system.
            """
            
            screenshot_base64 = None
            
            if screenshot:
                # Convert screenshot to base64 for API
                buffered = io.BytesIO()
                screenshot.save(buffered, format="JPEG")
                screenshot_base64 = base64.b64encode(buffered.getvalue()).decode('utf-8')
                
                # Create a message with image
                messages = [
                    {"role": "system", "content": "You are Vy, an AI desktop assistant. Use the screenshot for context."},
                    {"role": "user", "content": [
                        {"type": "text", "text": prompt},
                        {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{screenshot_base64}"}}
                    ]}
                ]
            else:
                # Text-only message
                messages = [
                    {"role": "system", "content": "You are Vy, an AI desktop assistant."},
                    {"role": "user", "content": prompt}
                ]
            
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024
                messages=messages,
                temperature=0.7,
                max_tokens=800
            )
            
            response_content = response.choices[0].message.content
            
            # Try to parse the JSON response
            try:
                action_data = json.loads(response_content)
                
                # Execute the action
                self.execute_action(action_data)
                
            except json.JSONDecodeError:
                # Fallback to showing the raw response
                self.show_response(response_content)
        
        except Exception as e:
            logger.error(f"Error processing command: {str(e)}")
            messagebox.showerror("Error", f"Error processing command: {str(e)}")
        
        finally:
            # Reset processing flag
            self.processing = False
    
    def execute_action(self, action_data):
        """Execute an action based on the parsed response."""
        action_type = action_data.get("action_type", "")
        description = action_data.get("description", "")
        steps = action_data.get("steps", [])
        
        # Show what we're going to do
        self.show_notification("Vy", description)
        
        try:
            if action_type == "system":
                # System actions like launching apps
                for step in steps:
                    step_type = step.get("type", "")
                    
                    if step_type == "launch_app":
                        app_name = step.get("app_name", "")
                        self.launch_application(app_name)
                    
                    elif step_type == "open_url":
                        url = step.get("url", "")
                        webbrowser.open(url)
                    
                    elif step_type == "open_file":
                        file_path = step.get("file_path", "")
                        os.startfile(file_path)
                    
                    # Add more system action types as needed
            
            elif action_type == "automation":
                # Automation actions like clicking or typing
                for step in steps:
                    step_type = step.get("type", "")
                    
                    if step_type == "click":
                        x = step.get("x", 0)
                        y = step.get("y", 0)
                        pyautogui.click(x, y)
                    
                    elif step_type == "type":
                        text = step.get("text", "")
                        pyautogui.write(text)
                    
                    elif step_type == "key_press":
                        key = step.get("key", "")
                        pyautogui.press(key)
                    
                    elif step_type == "key_combo":
                        keys = step.get("keys", [])
                        if keys:
                            pyautogui.hotkey(*keys)
                    
                    # Add more automation action types as needed
            
            elif action_type == "information":
                # Information actions like showing a message
                # We already showed the description notification, but could show more details
                message = action_data.get("message", description)
                messagebox.showinfo("Vy", message)
            
            # Add more action types as needed
        
        except Exception as e:
            logger.error(f"Error executing action: {str(e)}")
            messagebox.showerror("Error", f"Error executing action: {str(e)}")
    
    def launch_application(self, app_name):
        """Launch an application by name."""
        try:
            # Try to normalize common app names
            app_map = {
                "chrome": "chrome.exe",
                "firefox": "firefox.exe",
                "edge": "msedge.exe",
                "word": "winword.exe",
                "excel": "excel.exe",
                "powerpoint": "powerpnt.exe",
                "notepad": "notepad.exe",
                "calculator": "calc.exe",
                "explorer": "explorer.exe"
            }
            
            # Check if we have a mapping for this app
            if app_name.lower() in app_map:
                app_name = app_map[app_name.lower()]
            
            # Launch the app
            os.system(f"start {app_name}")
            
        except Exception as e:
            logger.error(f"Error launching application {app_name}: {str(e)}")
            raise
    
    def show_notification(self, title, message):
        """Show a system notification."""
        try:
            from win10toast import ToastNotifier
            toaster = ToastNotifier()
            toaster.show_toast(title, message, duration=5, threaded=True)
        except:
            # Fallback to a simple messagebox
            messagebox.showinfo(title, message)
    
    def show_response(self, text):
        """Show a response in a message box."""
        messagebox.showinfo("Vy", text)
    
    def run(self):
        """Run the application."""
        self.root.mainloop()

def main():
    """Main function to run the application."""
    assistant = VisualAssistant()
    assistant.run()

if __name__ == "__main__":
    main()
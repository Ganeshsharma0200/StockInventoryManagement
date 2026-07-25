import tkinter as tk
from tkinter import messagebox, simpledialog

# ---------- Dialog Helpers ----------
def show_info(title, message):
    """Show an info message box."""
    messagebox.showinfo(title, message)

def show_warning(title, message):
    """Show a warning message box."""
    messagebox.showwarning(title, message)

def show_error(title, message):
    """Show an error message box."""
    messagebox.showerror(title, message)

def ask_yes_no(title, message):
    """Ask a yes/no question and return True/False."""
    return messagebox.askyesno(title, message)

def ask_string(title, prompt, default=""):
    """Ask the user to input a string."""
    return simpledialog.askstring(title, prompt, initialvalue=default)

# ---------- Data Validation ----------
def validate_numeric_array(data):
    """Check if the data is a numeric numpy array."""
    import numpy as np
    if not isinstance(data, np.ndarray):
        raise TypeError("Data must be a NumPy array.")
    if not np.issubdtype(data.dtype, np.number):
        raise TypeError("Array must contain numeric data.")

def validate_non_empty_string(value, name="Value"):
    """Check if a string is non-empty."""
    if not value or not isinstance(value, str):
        raise ValueError(f"{name} must be a non-empty string.")

# ---------- File Helpers ----------
def get_file_extension(file_path):
    """Return the file extension in lowercase without the dot."""
    import os
    return os.path.splitext(file_path)[1].lower().replace(".", "")

# ---------- GUI Helpers ----------
def clear_text_widget(text_widget):
    """Clear a Tkinter Text widget."""
    text_widget.delete("1.0", "end")

def insert_text_widget(text_widget, text):
    """Insert text into a Tkinter Text widget."""
    text_widget.insert("1.0", text)
    text_widget.see("1.0")

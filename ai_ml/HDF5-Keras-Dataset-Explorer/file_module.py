import os
import json

# ---------- Recent Files Management ----------
recent_files = []  # stores full paths of recently opened files
max_recent = 10    # maximum number of recent files to track

def add_recent_file(file_path):
    """Add a file to recent files list."""
    global recent_files
    if file_path in recent_files:
        recent_files.remove(file_path)
    recent_files.insert(0, file_path)
    if len(recent_files) > max_recent:
        recent_files = recent_files[:max_recent]

def get_recent_files():
    """Return the current list of recent files."""
    return recent_files

# ---------- Search Function ----------
def search_in_list(search_text, items):
    """
    Search for a string in a list of items.
    Returns all items containing the search_text (case-insensitive).
    """
    search_text = search_text.lower()
    return [item for item in items if search_text in item.lower()]

# ---------- Session Management ----------
session_file = "session.json"

def save_session():
    """Save recent files to session file."""
    global recent_files
    data = {"recent_files": recent_files}
    with open(session_file, "w") as f:
        json.dump(data, f, indent=2)

def load_session():
    """Load recent files from session file."""
    global recent_files
    if os.path.exists(session_file):
        with open(session_file, "r") as f:
            data = json.load(f)
            recent_files = data.get("recent_files", [])

import os
import tkinter as tk
from tkinter import ttk, filedialog
import customtkinter as ctk

ctk.set_appearance_mode("dark")
ctk.set_default_color_theme("blue")

# -----------------------------
# Ignore Rules
# -----------------------------

IGNORE_DIRS = {
    ".git",
    ".github",
    ".idea",
    ".vscode",
    ".venv",
    "venv",
    "env",
    "__pycache__",
    ".pytest_cache",
    ".mypy_cache",
    ".tox",
    "node_modules",
    "dist",
    "build",
    "coverage",
    ".next",
    "site-packages",
}

IGNORE_FILES = {
    "requirements.txt",
    "requirements-dev.txt",
    "requirements-test.txt",
    "package.json",
    "package-lock.json",
    "pnpm-lock.yaml",
    "yarn.lock",
    "poetry.lock",
    "Pipfile",
    "Pipfile.lock",
    ".gitignore",
    ".gitattributes",
    ".env",
    ".env.example",
    "README.md",
    "LICENSE",
}

SHOW_EXTENSIONS = {
    ".py",
    ".js",
    ".ts",
    ".jsx",
    ".tsx",
    ".java",
    ".c",
    ".cpp",
    ".h",
    ".hpp",
    ".cs",
    ".go",
    ".rs",
    ".php",
    ".rb",
    ".swift",
    ".kt",
    ".html",
    ".css",
    ".scss",
    ".json",
    ".yaml",
    ".yml",
    ".xml",
    ".sql",
    ".sh",
}


class ProjectTreeGUI(ctk.CTk):

    def __init__(self):
        super().__init__()

        self.title("Project Tree Explorer")
        self.geometry("1000x650")

        self.project_path = ""
        self.file_count = 0
        self.folder_count = 0

        # ---- Top Bar ----
        top = ctk.CTkFrame(self)
        top.pack(fill="x", padx=10, pady=10)

        self.path_label = ctk.CTkLabel(
            top,
            text="No project selected",
            anchor="w"
        )
        self.path_label.pack(side="left", padx=10, fill="x", expand=True)

        open_btn = ctk.CTkButton(
            top,
            text="📂 Open Project",
            command=self.open_project
        )
        open_btn.pack(side="right", padx=5)

        refresh_btn = ctk.CTkButton(
            top,
            text="🔄 Refresh",
            command=self.refresh
        )
        refresh_btn.pack(side="right", padx=5)

        export_btn = ctk.CTkButton(
            top,
            text="💾 Export",
            command=self.export_tree
        )
        export_btn.pack(side="right", padx=5)

        copy_btn = ctk.CTkButton(
            top,
            text="📋 Copy",
            command=self.copy_tree
        )
        copy_btn.pack(side="right", padx=5)

        # ---- Search Bar ----
        search_frame = ctk.CTkFrame(self)
        search_frame.pack(fill="x", padx=10, pady=(0, 10))

        ctk.CTkLabel(search_frame, text="🔍 Search").pack(side="left", padx=5)

        self.search_var = tk.StringVar()

        search = ctk.CTkEntry(
            search_frame,
            textvariable=self.search_var,
            width=300
        )
        search.pack(side="left", padx=5)

        search.bind("<KeyRelease>", lambda e: self.refresh())

        # ---- Tree View ----
        frame = ttk.Frame(self)
        frame.pack(fill="both", expand=True, padx=10, pady=(0, 10))

        self.tree = ttk.Treeview(frame)
        self.tree.pack(side="left", fill="both", expand=True)

        scrollbar = ttk.Scrollbar(
            frame,
            orient="vertical",
            command=self.tree.yview
        )
        scrollbar.pack(side="right", fill="y")
        self.tree.configure(yscrollcommand=scrollbar.set)

        # ---- Status Bar ----
        self.status = ctk.CTkLabel(
            self,
            text="Ready",
            anchor="w"
        )
        self.status.pack(fill="x", padx=10, pady=5)

    def open_project(self):
        folder = filedialog.askdirectory()

        if not folder:
            return

        self.project_path = folder
        self.path_label.configure(text=folder)
        self.refresh()

    def refresh(self):
        self.tree.delete(*self.tree.get_children())

        if not self.project_path:
            return

        self.file_count = 0
        self.folder_count = 0

        root = self.tree.insert(
            "",
            "end",
            text=os.path.basename(self.project_path),
            open=True
        )

        self.insert_nodes(root, self.project_path)

        self.status.configure(
            text=f"Folders: {self.folder_count} | Files: {self.file_count}"
        )

    def should_show_file(self, filename):
        if filename in IGNORE_FILES:
            return False

        ext = os.path.splitext(filename)[1].lower()
        return ext in SHOW_EXTENSIONS

    def folder_has_source(self, folder):
        for root, dirs, files in os.walk(folder):
            dirs[:] = [d for d in dirs if d not in IGNORE_DIRS]

            for f in files:
                if self.should_show_file(f):
                    return True

        return False

    def insert_nodes(self, parent, path):
        query = self.search_var.get().lower().strip()

        try:
            items = sorted(os.listdir(path))
        except Exception:
            return

        for item in items:
            full = os.path.join(path, item)

            if os.path.isdir(full):
                if item in IGNORE_DIRS:
                    continue

                if not self.folder_has_source(full):
                    continue

                node = self.tree.insert(
                    parent,
                    "end",
                    text="📁 " + item,
                    open=False
                )

                self.folder_count += 1
                self.insert_nodes(node, full)

            else:
                if not self.should_show_file(item):
                    continue

                if query and query not in item.lower():
                    continue

                ext = os.path.splitext(item)[1].lower()

                icon = "📄"
                if ext == ".py":
                    icon = "🐍"
                elif ext in {".js", ".ts"}:
                    icon = "🟨"
                elif ext in {".html"}:
                    icon = "🌐"
                elif ext in {".css", ".scss"}:
                    icon = "🎨"
                elif ext == ".json":
                    icon = "📦"

                self.tree.insert(
                    parent,
                    "end",
                    text=f"{icon} {item}"
                )

                self.file_count += 1

    def export_tree(self):
        filename = filedialog.asksaveasfilename(
            defaultextension=".txt",
            filetypes=[("Text File", "*.txt")]
        )

        if not filename:
            return

        with open(filename, "w", encoding="utf-8") as f:
            self.write_tree("", f)

        self.status.configure(text="Tree exported successfully.")

    def write_tree(self, node, file, indent=""):
        children = self.tree.get_children(node)

        for child in children:
            text = self.tree.item(child)["text"]
            file.write(indent + text + "\n")
            self.write_tree(child, file, indent + "    ")

    def copy_tree(self):
        lines = []

        def walk(node="", indent=""):
            for child in self.tree.get_children(node):
                text = self.tree.item(child)["text"]
                lines.append(indent + text)
                walk(child, indent + "    ")

        walk()

        self.clipboard_clear()
        self.clipboard_append("\n".join(lines))

        self.status.configure(text="Tree copied to clipboard.")


if __name__ == "__main__":
    app = ProjectTreeGUI()
    app.mainloop()
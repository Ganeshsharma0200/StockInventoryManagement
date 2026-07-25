import os
import shutil
import tkinter as tk
from tkinter import filedialog, messagebox
from collections import defaultdict

FILE_TYPES = {
    "Images": [".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp", ".svg"],
    "Videos": [".mp4", ".mkv", ".avi", ".mov", ".wmv", ".flv"],
    "Audio": [".mp3", ".wav", ".aac", ".flac", ".m4a", ".ogg"],
    "PDFs": [".pdf"],
    "Documents": [".doc", ".docx", ".txt", ".ppt", ".pptx", ".xls", ".xlsx", ".csv"],
    "Archives": [".zip", ".rar", ".7z", ".tar", ".gz"],
    "Code": [".py", ".js", ".html", ".css", ".java", ".cpp", ".c", ".php", ".json", ".xml"]
}

OUTPUT_MAIN_FOLDER = "_Organized_Files"

selected_folder = ""
scanned_files = []


def get_category(file_name):
    ext = os.path.splitext(file_name)[1].lower()

    for category, extensions in FILE_TYPES.items():
        if ext in extensions:
            return category

    return "Others"


def get_unique_path(path):
    if not os.path.exists(path):
        return path

    folder = os.path.dirname(path)
    file_name = os.path.basename(path)
    name, ext = os.path.splitext(file_name)

    i = 1
    while True:
        new_path = os.path.join(folder, f"{name}_{i}{ext}")
        if not os.path.exists(new_path):
            return new_path
        i += 1


def scan_folder():
    global selected_folder, scanned_files

    selected_folder = filedialog.askdirectory()

    if not selected_folder:
        return

    scanned_files = []
    count_by_category = defaultdict(int)
    count_by_extension = defaultdict(int)

    output_root = os.path.join(selected_folder, OUTPUT_MAIN_FOLDER)

    for root, dirs, files in os.walk(selected_folder):
        dirs[:] = [d for d in dirs if d != OUTPUT_MAIN_FOLDER]

        for file_name in files:
            file_path = os.path.join(root, file_name)

            if file_path.startswith(output_root):
                continue

            category = get_category(file_name)
            ext = os.path.splitext(file_name)[1].lower()

            if ext == "":
                ext = "No Extension"

            scanned_files.append(file_path)
            count_by_category[category] += 1
            count_by_extension[ext] += 1

    folder_label.config(text=f"Selected Folder:\n{selected_folder}")

    report_box.delete("1.0", tk.END)

    report_box.insert(tk.END, "SCAN REPORT\n")
    report_box.insert(tk.END, "-" * 40 + "\n")
    report_box.insert(tk.END, f"Total Files Found: {len(scanned_files)}\n\n")

    report_box.insert(tk.END, "Category Wise:\n")
    for category, count in count_by_category.items():
        report_box.insert(tk.END, f"{category}: {count}\n")

    report_box.insert(tk.END, "\nFormat Wise:\n")
    for ext, count in sorted(count_by_extension.items()):
        report_box.insert(tk.END, f"{ext}: {count}\n")

    if len(scanned_files) > 0:
        start_btn.config(state=tk.NORMAL)
    else:
        start_btn.config(state=tk.DISABLED)
        messagebox.showinfo("No Files", "Is folder ke andar koi file nahi mili.")


def sort_files():
    global selected_folder, scanned_files

    if not selected_folder or not scanned_files:
        messagebox.showwarning("Warning", "Pehle folder scan karo.")
        return

    confirm = messagebox.askyesno(
        "Confirm Sort",
        f"Total {len(scanned_files)} files sort hongi.\n\nStart karna hai?"
    )

    if not confirm:
        return

    output_root = os.path.join(selected_folder, OUTPUT_MAIN_FOLDER)
    os.makedirs(output_root, exist_ok=True)

    moved = 0
    failed = 0

    for old_path in scanned_files:
        if not os.path.exists(old_path):
            failed += 1
            continue

        file_name = os.path.basename(old_path)
        category = get_category(file_name)

        target_folder = os.path.join(output_root, category)
        os.makedirs(target_folder, exist_ok=True)

        target_path = os.path.join(target_folder, file_name)
        target_path = get_unique_path(target_path)

        try:
            shutil.move(old_path, target_path)
            moved += 1
        except Exception as e:
            print("Failed:", old_path, "Error:", e)
            failed += 1

    messagebox.showinfo(
        "Sorting Complete",
        f"Files Sorted Successfully: {moved}\nFailed Files: {failed}"
    )

    start_btn.config(state=tk.DISABLED)
    scan_folder()


root = tk.Tk()
root.title("File Organizer Pro")
root.geometry("650x600")

title = tk.Label(root, text="File Organizer Pro", font=("Arial", 22, "bold"))
title.pack(pady=10)

folder_label = tk.Label(root, text="No folder selected", wraplength=600)
folder_label.pack(pady=5)

scan_btn = tk.Button(
    root,
    text="Select Folder & Scan",
    font=("Arial", 12),
    width=25,
    command=scan_folder
)
scan_btn.pack(pady=10)

report_box = tk.Text(root, height=22, width=75)
report_box.pack(pady=10)

start_btn = tk.Button(
    root,
    text="Start Sort",
    font=("Arial", 12, "bold"),
    width=25,
    state=tk.DISABLED,
    command=sort_files
)
start_btn.pack(pady=10)

root.mainloop()
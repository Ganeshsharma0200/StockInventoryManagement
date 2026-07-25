import random
from tkinter import Tk
from tkinter.filedialog import askopenfilename

def split_jsonl(infile, train_ratio=0.8, val_ratio=0.1):
    with open(infile, "r", encoding="utf-8") as f:
        lines = f.readlines()
    
    if not lines:
        print("❌ The file is empty!")
        return

    random.shuffle(lines)
    n = len(lines)
    t = int(n * train_ratio)
    v = t + int(n * val_ratio)

    with open("train.jsonl", "w", encoding="utf-8") as f:
        f.writelines(lines[:t])
    with open("val.jsonl", "w", encoding="utf-8") as f:
        f.writelines(lines[t:v])
    with open("test.jsonl", "w", encoding="utf-8") as f:
        f.writelines(lines[v:])

    print(f"✅ Done! Total lines: {n}")
    print(f"Train: {len(lines[:t])}, Val: {len(lines[t:v])}, Test: {len(lines[v:])}")

# Hide main Tkinter window
Tk().withdraw()

# Open file dialog to choose your JSONL file
file_path = askopenfilename(title="Select your JSONL file", filetypes=[("JSONL files", "*.jsonl")])

if file_path:
    split_jsonl(file_path)
else:
    print("❌ No file selected!")

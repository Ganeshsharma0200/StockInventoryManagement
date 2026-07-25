import pyautogui
import time
import threading
import tkinter as tk
from itertools import combinations
from pynput import keyboard

coordinates = []
running = False

# Set Target with mouse
def set_target():
    if len(coordinates) >= 6:
        return
    status_label.config(text=f"Move mouse to Target {len(coordinates)+1}... (3s)")
    root.update()
    time.sleep(3)
    x, y = pyautogui.position()
    coordinates.append((x, y))
    coord_list.insert(tk.END, f"Target {len(coordinates)}: {x}, {y}")
    if len(coordinates) == 6:
        start_button.config(state=tk.NORMAL)
        status_label.config(text="All 6 targets set. Ready to start.")
    else:
        status_label.config(text=f"Target {len(coordinates)} set.")

# Ctrl+F8 to stop
def on_press(key):
    global running
    try:
        if key == keyboard.Key.f8 and any([k == keyboard.Key.ctrl_l or k == keyboard.Key.ctrl_r for k in current_keys]):
            running = False
            status_label.config(text="Process manually stopped with Ctrl+F8.")
            return False
    except AttributeError:
        pass

current_keys = set()

def on_key_down(key):
    current_keys.add(key)
    if key == keyboard.Key.f8 and (keyboard.Key.ctrl_l in current_keys or keyboard.Key.ctrl_r in current_keys):
        global running
        running = False
        status_label.config(text="Stopped with Ctrl+F8.")
        return False

def on_key_up(key):
    current_keys.discard(key)

# Start Clicking Logic
def start_clicking():
    global running
    if len(coordinates) != 6:
        status_label.config(text="Please set all 6 targets first.")
        return

    running = True
    status_label.config(text="Running... Press Ctrl+F8 to stop.")

    def run():
        global running
        while running:
            for r in range(1, 5):
                for subset in combinations([0, 1, 2, 3], r):
                    if not running:
                        break

                    for idx in subset:
                        pyautogui.click(coordinates[idx])
                        time.sleep(0.3)

                    pyautogui.click(coordinates[4])  # Submit
                    time.sleep(1)

                    for idx in subset:
                        pyautogui.click(coordinates[idx])
                        time.sleep(0.3)

            if not running:
                break

            pyautogui.click(coordinates[5])  # Next
            time.sleep(2)

    # Start thread for automation
    threading.Thread(target=run, daemon=True).start()

    # Start keyboard listener
    listener = keyboard.Listener(on_press=on_key_down, on_release=on_key_up)
    listener.start()

# GUI
root = tk.Tk()
root.title("Auto Clicker - Subset Submit Repeat")
root.geometry("400x400")

tk.Label(root, text="Set 6 Targets with Mouse:").pack(pady=10)
tk.Button(root, text="Set Target", command=set_target).pack()

coord_list = tk.Listbox(root, width=40, height=8)
coord_list.pack(pady=10)

start_button = tk.Button(root, text="Start", command=start_clicking, state=tk.DISABLED)
start_button.pack(pady=10)

status_label = tk.Label(root, text="Waiting to set targets...", fg="blue")
status_label.pack(pady=20)

root.mainloop()

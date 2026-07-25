import tkinter as tk
from tkinter import messagebox
import pyautogui
import time
from threading import Thread
from pynput import keyboard
from pynput.keyboard import Controller as KeyController, Key
from PIL import Image
from fpdf import FPDF
import os

running = False
screenshots = []
ctrl_pressed = False  # Track ctrl state
keyboard_controller = KeyController()

# Floating timer
class FloatingTimer:
    def __init__(self):
        self.window = tk.Toplevel()
        self.window.overrideredirect(True)
        self.window.attributes("-topmost", True)
        self.window.attributes("-alpha", 0.7)
        self.label = tk.Label(self.window, text="", font=("Arial", 18), bg="black", fg="white")
        self.label.pack()
        self.hide()

    def update_text(self, text):
        self.label.config(text=text)
        self.window.update_idletasks()
        self.window.geometry(f"+{pyautogui.size().width - 220}+30")
        self.show()

    def show(self):
        self.window.deiconify()

    def hide(self):
        self.window.withdraw()

def take_screenshot():
    return pyautogui.screenshot()

def save_pdf(images, output="screenshots.pdf"):
    pdf = FPDF(unit="pt", format=[images[0].width, images[0].height])
    for img in images:
        img_path = f"temp_{time.time()}.png"
        img.save(img_path)
        pdf.add_page()
        pdf.image(img_path, 0, 0)
        os.remove(img_path)
    pdf.output(output)

def on_key_press(key):
    global running, ctrl_pressed
    try:
        if key == keyboard.Key.ctrl_l or key == keyboard.Key.ctrl_r:
            ctrl_pressed = True
        if key == keyboard.Key.f12 and ctrl_pressed:
            running = False
            return False
    except:
        pass

def on_key_release(key):
    global ctrl_pressed
    if key == keyboard.Key.ctrl_l or key == keyboard.Key.ctrl_r:
        ctrl_pressed = False

def start_listener():
    listener = keyboard.Listener(on_press=on_key_press, on_release=on_key_release)
    listener.start()

def press_arrow_key():
    keyboard_controller.press(Key.right)
    keyboard_controller.release(Key.right)

def screenshot_loop(update_timer_text, floating_timer, on_finish):
    global running

    # Initial 10s wait
    for i in range(5, 0, -1):
        if not running:
            break
        update_timer_text(f"First screenshot in {i}s...")
        floating_timer.update_text(f"{i}s")
        time.sleep(1)

    floating_timer.hide()
    if running:
        screenshots.append(take_screenshot())
        press_arrow_key()

    # Loop every 3s
    while True:
        for i in range(1, 0, -1):
            if not running:
                break
            update_timer_text(f"Next screenshot in {i}s...")
            floating_timer.update_text(f"{i}s")
            time.sleep(1)

        if not running:
            break

        floating_timer.hide()
        screenshots.append(take_screenshot())
        press_arrow_key()

    # Always save PDF after stopping
    if screenshots:
        save_pdf(screenshots)
        on_finish("PDF saved as screenshots.pdf")
    else:
        on_finish("No screenshots taken.")


def start_screenshots(status_label, start_button, stop_button, floating_timer):
    global running
    if not running:
        running = True
        start_button.config(state="disabled")
        stop_button.config(state="normal")

        def update_status(msg):
            status_label.config(text=msg)

        def finish(msg):
            status_label.config(text=msg)
            floating_timer.hide()
            messagebox.showinfo("Done", msg)

        Thread(target=screenshot_loop, args=(update_status, floating_timer, finish), daemon=True).start()

def stop_screenshots():
    global running
    running = False

def main_gui():
    root = tk.Tk()
    root.title("Screenshot Tool")
    root.geometry("350x180")
    root.resizable(False, False)

    status_label = tk.Label(root, text="Click Start to begin", font=("Arial", 14))
    status_label.pack(pady=20)

    button_frame = tk.Frame(root)
    button_frame.pack()

    start_button = tk.Button(button_frame, text="Start", width=12)
    stop_button = tk.Button(button_frame, text="Stop (or Ctrl+F12)", width=16, state="disabled", command=stop_screenshots)
    start_button.grid(row=0, column=0, padx=10)
    stop_button.grid(row=0, column=1, padx=10)

    floating_timer = FloatingTimer()
    start_button.config(command=lambda: start_screenshots(status_label, start_button, stop_button, floating_timer))

    Thread(target=start_listener, daemon=True).start()
    root.mainloop()

if __name__ == "__main__":
    main_gui()

import pyautogui
from pynput import keyboard
from fpdf import FPDF
from datetime import datetime
import os

# Globals
screenshot_list = []
capture = False
screenshot_dir = "screenshots_temp"

# Make directory for temporary screenshots
if not os.path.exists(screenshot_dir):
    os.makedirs(screenshot_dir)

# Take Screenshot and Save
def take_screenshot():
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
    filename = os.path.join(screenshot_dir, f"{timestamp}.png")
    screenshot = pyautogui.screenshot()
    screenshot.save(filename)
    screenshot_list.append(filename)
    print(f"Screenshot taken: {filename}")

# Hotkey Listener
def on_press(key):
    global capture

    try:
        if key == keyboard.Key.cmd and not capture:
            capture = True

        # When Windows + Z is pressed
        if capture and key.char == 'z':
            take_screenshot()
    except AttributeError:
        pass

def on_release(key):
    global capture

    # Stop on ESC
    if key == keyboard.Key.esc:
        print("Stopping and generating PDF...")
        return False
    
    if key == keyboard.Key.cmd:
        capture = False

# Save all screenshots to PDF
def save_pdf():
    if not screenshot_list:
        print("No screenshots taken.")
        return

    pdf = FPDF()
    for img_path in sorted(screenshot_list):
        pdf.add_page()
        pdf.image(img_path, x=10, y=10, w=190)
    
    output_file = "screenshots_output.pdf"
    pdf.output(output_file)
    print(f"PDF saved as {output_file}")

    # Clean up
    for file in screenshot_list:
        os.remove(file)
    os.rmdir(screenshot_dir)

# Main Listener
def main():
    print("Press Win + Z to take screenshot. Press ESC to stop and save PDF.")
    with keyboard.Listener(on_press=on_press, on_release=on_release) as listener:
        listener.join()
    save_pdf()

if __name__ == "__main__":
    main()

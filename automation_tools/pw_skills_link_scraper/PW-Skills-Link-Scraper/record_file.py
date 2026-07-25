from pynput import mouse, keyboard
from pynput.keyboard import Key, KeyCode, Listener as KListener
import time
import threading

events = []
play_triggered = threading.Event()
MAX_LOOPS = 30

# Step 1: Wait before recording
print("⌛ Starting in 5 seconds... Move mouse to start position.")
time.sleep(5)

# Event handlers
def on_click(x, y, button, pressed):
    if pressed:
        events.append(('click', x, y, button.name))
        print(f"Mouse clicked at {(x, y)} with {button.name}")

def on_key_press(key):
    try:
        events.append(('key', key.char))
        print(f"Key pressed: {key.char}")
    except AttributeError:
        events.append(('key', str(key)))
        print(f"Special key pressed: {key}")

# Function to monitor Ctrl+F1
def ctrl_f1_listener():
    ctrl_pressed = set()

    def on_press(key):
        if key == Key.ctrl_l or key == Key.ctrl_r:
            ctrl_pressed.add(key)
        elif key == Key.f1 and (Key.ctrl_l in ctrl_pressed or Key.ctrl_r in ctrl_pressed):
            print("🛑 Ctrl + F1 pressed. Stopping recording and starting playback...")
            play_triggered.set()
            return False  # stop listener

    def on_release(key):
        if key in ctrl_pressed:
            ctrl_pressed.remove(key)

    with KListener(on_press=on_press, on_release=on_release) as listener:
        listener.join()

# Recording function
def record():
    print("🔴 Recording... Press Ctrl + F1 to stop and start playback.")
    mouse_listener = mouse.Listener(on_click=on_click)
    keyboard_listener = keyboard.Listener(on_press=on_key_press)

    mouse_listener.start()
    keyboard_listener.start()

    play_triggered.wait()  # wait for Ctrl + F1
    mouse_listener.stop()
    keyboard_listener.stop()
    print("✅ Recording stopped.")

# Playback function
def play():
    print(f"▶️ Starting playback loop (max {MAX_LOOPS} times)...")
    mouse_ctrl = mouse.Controller()
    keyboard_ctrl = keyboard.Controller()

    for i in range(MAX_LOOPS):
        print(f"🔁 Loop {i + 1}/{MAX_LOOPS}")
        for event in events:
            time.sleep(5)
            e_type = event[0]

            if e_type == 'click':
                _, x, y, button = event
                mouse_ctrl.position = (x, y)
                mouse_ctrl.click(getattr(mouse.Button, button))
            elif e_type == 'key':
                _, key = event
                try:
                    keyboard_ctrl.press(key)
                    keyboard_ctrl.release(key)
                except Exception as e:
                    print(f"Error pressing key: {e}")
    print("✅ All playback loops complete.")

# Start everything
threading.Thread(target=ctrl_f1_listener, daemon=True).start()
record()
play()



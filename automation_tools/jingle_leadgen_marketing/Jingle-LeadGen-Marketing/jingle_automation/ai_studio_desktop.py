from __future__ import annotations

import argparse
import time
import webbrowser
from pathlib import Path

import cv2
import numpy as np
import pyautogui
import pyperclip


AI_STUDIO_URL = "https://aistudio.google.com/prompts/new_chat"


def paste_prompt_to_ai_studio(
    prompt_file: Path,
    *,
    open_page: bool = True,
    submit: bool = False,
    submit_mode: str = "both",
    wait_seconds: float = 8.0,
    click_x: int | None = None,
    click_y: int | None = None,
    run_click_x: int | None = None,
    run_click_y: int | None = None,
) -> None:
    if not prompt_file.exists():
        raise RuntimeError(f"Prompt file not found: {prompt_file}")

    prompt = prompt_file.read_text(encoding="utf-8")
    if not prompt.strip():
        raise RuntimeError(f"Prompt file is empty: {prompt_file}")

    pyautogui.FAILSAFE = True
    pyperclip.copy(prompt)

    if open_page:
        webbrowser.open(AI_STUDIO_URL)
        time.sleep(wait_seconds)
        wait_for_screen_stable(timeout=max(8.0, wait_seconds), interval=0.8)

    focus_prompt_box(click_x=click_x, click_y=click_y)
    pyautogui.hotkey("ctrl", "v")
    time.sleep(0.4)

    if submit:
        submit_prompt(mode=submit_mode, click_x=run_click_x, click_y=run_click_y)


def wait_for_screen_stable(timeout: float = 15.0, interval: float = 0.8, threshold: float = 2.5) -> bool:
    previous: np.ndarray | None = None
    stable_count = 0
    deadline = time.time() + timeout

    while time.time() < deadline:
        frame = np.asarray(pyautogui.screenshot())
        gray = cv2.cvtColor(frame, cv2.COLOR_RGB2GRAY)
        gray = cv2.resize(gray, (320, 180), interpolation=cv2.INTER_AREA)

        if previous is not None:
            diff = float(cv2.absdiff(gray, previous).mean())
            if diff < threshold:
                stable_count += 1
                if stable_count >= 2:
                    return True
            else:
                stable_count = 0
        previous = gray
        time.sleep(interval)

    return False


def focus_prompt_box(*, click_x: int | None = None, click_y: int | None = None) -> None:
    if click_x is not None and click_y is not None:
        pyautogui.click(click_x, click_y)
        return

    width, height = pyautogui.size()
    pyautogui.click(width // 2, int(height * 0.84))


def submit_prompt(*, mode: str = "both", click_x: int | None = None, click_y: int | None = None) -> None:
    selected = mode.lower().strip()
    if selected in {"ctrl-enter", "both"}:
        pyautogui.hotkey("ctrl", "enter")
        time.sleep(0.8)

    if selected in {"click", "both"}:
        if click_x is not None and click_y is not None:
            pyautogui.click(click_x, click_y)
            return
        width, height = pyautogui.size()
        pyautogui.click(int(width * 0.92), int(height * 0.88))


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Paste an exported prompt into Google AI Studio using desktop automation.")
    parser.add_argument("--prompt-file", required=True, help="Path to prompt text file.")
    parser.add_argument("--submit", action="store_true", help="Submit after paste with Ctrl+Enter.")
    parser.add_argument("--submit-mode", choices=["ctrl-enter", "click", "both"], default="both", help="How to submit after paste.")
    parser.add_argument("--no-open", action="store_true", help="Do not open AI Studio; paste into the current active window.")
    parser.add_argument("--wait-seconds", type=float, default=8.0, help="Seconds to wait after opening AI Studio.")
    parser.add_argument("--click-x", type=int, help="Optional exact prompt-box X coordinate.")
    parser.add_argument("--click-y", type=int, help="Optional exact prompt-box Y coordinate.")
    parser.add_argument("--run-click-x", type=int, help="Optional exact Run button X coordinate.")
    parser.add_argument("--run-click-y", type=int, help="Optional exact Run button Y coordinate.")
    return parser


def main() -> None:
    args = build_parser().parse_args()
    paste_prompt_to_ai_studio(
        Path(args.prompt_file),
        open_page=not args.no_open,
        submit=args.submit,
        submit_mode=args.submit_mode,
        wait_seconds=args.wait_seconds,
        click_x=args.click_x,
        click_y=args.click_y,
        run_click_x=args.run_click_x,
        run_click_y=args.run_click_y,
    )
    print("Prompt pasted into AI Studio.")


if __name__ == "__main__":
    main()

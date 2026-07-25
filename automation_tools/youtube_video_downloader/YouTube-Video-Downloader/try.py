import yt_dlp
import tkinter as tk
from tkinter import ttk, messagebox
import threading

# ---------- Helper ----------
def mb(x):
    return round(x / (1024 * 1024), 2) if x else 0

# ---------- Progress Hook ----------
def progress_hook(d):
    if d['status'] == 'downloading':
        downloaded = d.get('downloaded_bytes', 0)
        total = d.get('total_bytes') or d.get('total_bytes_estimate', 1)
        speed = d.get('speed', 0)

        percent = downloaded / total * 100 if total else 0

        progress_bar['value'] = percent
        percent_label.config(text=f"{percent:.1f}%")
        size_label.config(text=f"{mb(downloaded)} MB / {mb(total)} MB")
        speed_label.config(text=f"Speed: {mb(speed)} MB/s")

        root.update_idletasks()

    elif d['status'] == 'finished':
        progress_bar['value'] = 100
        percent_label.config(text="100%")
        status_label.config(text="Download Complete ✅", fg="green")

# ---------- Download ----------
def start_download():
    url = url_entry.get().strip()
    quality = quality_var.get()

    if not url:
        messagebox.showerror("Error", "URL dalo bhai!")
        return

    # ❌ Clip detect
    if "/clip/" in url:
        messagebox.showerror("Error", "Clip link use mat karo! Normal video link daalo ❌")
        return

    status_label.config(text="Downloading...", fg="blue")
    progress_bar['value'] = 0

    ydl_opts = {
        'outtmpl': '%(title)s.%(ext)s',
        'progress_hooks': [progress_hook],
        'noplaylist': False,

        # 🔥 Network Fix
        'retries': 10,
        'fragment_retries': 10,
        'skip_unavailable_fragments': True,
        'merge_output_format': 'mp4',

        # 🔥 403 Fix (IMPORTANT)
        'http_headers': {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
            'Accept-Language': 'en-US,en;q=0.9',
        },

        # 🔥 Cookie Fix (VERY POWERFUL)
        'cookiesfrombrowser': ('chrome',),

        'quiet': True,
        'no_warnings': True,
    }

    # ---------- Quality ----------
    if quality == "Best":
        ydl_opts['format'] = 'bestvideo+bestaudio/best'
    elif quality == "1080p":
        ydl_opts['format'] = 'bestvideo[height<=1080]+bestaudio/best[height<=1080]'
    elif quality == "720p":
        ydl_opts['format'] = 'bestvideo[height<=720]+bestaudio/best[height<=720]'
    elif quality == "360p":
        ydl_opts['format'] = 'bestvideo[height<=360]+bestaudio/best[height<=360]'
    elif quality == "MP3":
        ydl_opts['format'] = 'bestaudio/best'
        ydl_opts['postprocessors'] = [{
            'key': 'FFmpegExtractAudio',
            'preferredcodec': 'mp3',
            'preferredquality': '192',
        }]

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            ydl.download([url])
    except Exception as e:
        messagebox.showerror("Error", str(e))
        status_label.config(text="Error ❌", fg="red")

def download_thread():
    threading.Thread(target=start_download, daemon=True).start()

# ---------- GUI ----------
root = tk.Tk()
root.title("YouTube Downloader")

root.geometry("560x430")
root.resizable(False, False)

tk.Label(root, text="YouTube Downloader", font=("Arial", 18, "bold")).pack(pady=12)

tk.Label(root, text="YouTube Video URL").pack()
url_entry = tk.Entry(root, width=68)
url_entry.pack(pady=6)

tk.Label(root, text="Select Quality").pack(pady=(10, 5))

quality_var = tk.StringVar(value="Best")
quality_box = ttk.Combobox(
    root,
    textvariable=quality_var,
    values=["Best", "1080p", "720p", "360p", "MP3"],
    state="readonly",
    width=22
)
quality_box.pack()

progress_bar = ttk.Progressbar(root, orient="horizontal", length=480, mode="determinate")
progress_bar.pack(pady=22)

percent_label = tk.Label(root, text="0%", font=("Arial", 11, "bold"), fg="green")
percent_label.pack()

size_label = tk.Label(root, text="0 MB / 0 MB")
size_label.pack()

speed_label = tk.Label(root, text="Speed: 0 MB/s")
speed_label.pack(pady=(0, 10))

status_label = tk.Label(root, text="", font=("Arial", 10))
status_label.pack(pady=(0, 12))

tk.Button(
    root,
    text="Download",
    command=download_thread,
    bg="green",
    fg="white",
    font=("Arial", 12, "bold"),
    width=24,
    height=2
).pack(pady=10)

root.mainloop()
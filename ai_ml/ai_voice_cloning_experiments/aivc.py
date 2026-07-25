import os
import sounddevice as sd
import numpy as np
import wave
import librosa
import pyttsx3
from scipy.spatial.distance import cosine
import tkinter as tk
from tkinter import filedialog, messagebox
from tkinter import ttk
import threading

# ========================
# SETTINGS
# ========================
SAMPLE_RATE = 22050
DATASET_PATH = "dataset"
CHUNK_DURATION = 5  # seconds per chunk

# ========================
# FIX DATASET FOLDER
# ========================
if os.path.exists(DATASET_PATH) and not os.path.isdir(DATASET_PATH):
    os.remove(DATASET_PATH)
os.makedirs(DATASET_PATH, exist_ok=True)

dataset_features = None  # global variable

# ========================
# RECORD VOICE
# ========================
def record_voice(filename, duration=10, progress_callback=None, apply_noise_reduction=True):
    try:
        messagebox.showinfo("Recording", f"Recording for {duration} seconds...")
        import time
        
        total_samples = int(duration * SAMPLE_RATE)
        audio = sd.rec(total_samples, samplerate=SAMPLE_RATE, channels=1)
        
        start_time = time.time()
        
        while True:
            elapsed = time.time() - start_time
            progress = min(100, (elapsed / duration) * 100)
            
            if progress_callback:
                progress_callback(progress)
            
            if elapsed >= duration:
                break
            
            time.sleep(0.1)
        
        sd.wait()

        filepath = os.path.join(DATASET_PATH, filename)

        # Apply noise reduction if enabled
        if apply_noise_reduction:
            audio_clean = reduce_noise(audio.flatten(), SAMPLE_RATE)
        else:
            audio_clean = audio.flatten()

        with wave.open(filepath, 'wb') as f:
            f.setnchannels(1)
            f.setsampwidth(2)
            f.setframerate(SAMPLE_RATE)
            f.writeframes((audio_clean * 32767).astype(np.int16).tobytes())

        if apply_noise_reduction:
            messagebox.showinfo("Saved", f"✅ Saved with noise reduction: {filepath}")
        else:
            messagebox.showinfo("Saved", f"✅ Saved (no noise reduction): {filepath}")

    except Exception as e:
        messagebox.showerror("Error", str(e))

# ========================
# NOISE REDUCTION
# ========================
def reduce_noise(audio, sr):
    # Simple noise reduction using spectral subtraction
    # Get noise profile from first 0.5 seconds (assuming silence/noise)
    noise_samples = int(0.5 * sr)
    if len(audio) > noise_samples:
        noise_profile = audio[:noise_samples]
    else:
        noise_profile = audio[:len(audio)//4]  # Use first quarter if too short
    
    # Compute noise spectrum
    noise_stft = librosa.stft(noise_profile, n_fft=2048, hop_length=512)
    noise_magnitude = np.abs(noise_stft)
    noise_mean = np.mean(noise_magnitude, axis=1, keepdims=True)
    
    # Process main audio
    audio_stft = librosa.stft(audio, n_fft=2048, hop_length=512)
    audio_magnitude = np.abs(audio_stft)
    audio_phase = np.angle(audio_stft)
    
    # Spectral subtraction
    reduced_magnitude = np.maximum(audio_magnitude - noise_mean * 1.5, 0)
    
    # Reconstruct audio
    reduced_stft = reduced_magnitude * np.exp(1j * audio_phase)
    reduced_audio = librosa.istft(reduced_stft, hop_length=512)
    
    return reduced_audio

# ========================
# BUILD DATASET
# ========================
def build_dataset():
    features = []
    files = os.listdir(DATASET_PATH)

    if len(files) == 0:
        messagebox.showerror("Error", "Dataset empty! Record voice first.")
        return None

    for file in files:
        if file.endswith(".wav"):
            path = os.path.join(DATASET_PATH, file)
            feat = extract_features(path)
            features.append(feat)

    messagebox.showinfo("Dataset", f"{len(features)} files processed ✅")
    return np.array(features)

# ========================
# CHECK SIMILARITY
# ========================
def check_similarity(input_file, dataset_features):
    input_feat = extract_features(input_file)
    scores = []
    
    for feat in dataset_features:
        similarity = 1 - cosine(input_feat, feat)
        scores.append(similarity)
    
    avg_score = np.mean(scores)
    max_score = np.max(scores)
    min_score = np.min(scores)
    
    # Normalize score to 0-100
    final_score = max(0, min(100, avg_score * 100))
    
    return avg_score, max_score, min_score, final_score

# ========================
# TEXT TO SPEECH
# ========================
def speak_text(text):
    engine = pyttsx3.init()
    engine.say(text)
    engine.runAndWait()

# ========================
# SPLIT AUDIO INTO CHUNKS
# ========================
def split_audio(file_path, output_folder=DATASET_PATH, chunk_duration=CHUNK_DURATION):
    y, sr = librosa.load(file_path, sr=None)
    samples_per_chunk = int(chunk_duration * sr)
    total_chunks = len(y) // samples_per_chunk

    os.makedirs(output_folder, exist_ok=True)

    for i in range(total_chunks):
        start = i * samples_per_chunk
        end = start + samples_per_chunk
        chunk = y[start:end]
        out_file = os.path.join(output_folder, f"{os.path.splitext(os.path.basename(file_path))[0]}_chunk{i+1}.wav")
        librosa.output.write_wav(out_file, chunk, sr)

    messagebox.showinfo("Done", f"🔥 Audio split into {total_chunks} chunks!")

# ========================
# GUI
# ========================
def start_gui():
    def record_btn():
        name = file_name_entry.get()
        if not name:
            messagebox.showerror("Error", "Enter a filename!")
            return
        
        duration = int(duration_entry.get())
        progress_bar.config(value=0)
        progress_label.config(text="0%")
        
        def update_progress(progress):
            progress_bar.config(value=progress)
            progress_label.config(text=f"{progress:.1f}%")
            root.update()
        
        # Run recording in a separate thread to keep GUI responsive
        apply_nr = noise_reduction_var.get()
        thread = threading.Thread(target=record_voice, args=(name + ".wav", duration, update_progress, apply_nr))
        thread.start()

    def build_btn():
        global dataset_features
        dataset_features = build_dataset()

    def test_btn():
        if dataset_features is None:
            messagebox.showerror("Error", "Build dataset first!")
            return
        file = filedialog.askopenfilename(filetypes=[("WAV files", "*.wav")])
        if not file:
            return
        avg_score, max_score, min_score, final_score = check_similarity(file, dataset_features)
        
        # Determine match status
        if final_score > 70:
            status = "✅ STRONG MATCH"
        elif final_score > 50:
            status = "⚠️ POSSIBLE MATCH"
        else:
            status = "❌ NO MATCH"
        
        message = f"""
{status}

Average Score: {avg_score:.3f}
Final Score: {final_score:.1f}%

Max Match: {max_score:.3f}
Min Match: {min_score:.3f}

(Score above 0.7 = Your Voice)
(Score below 0.5 = Different Voice)
        """.strip()
        messagebox.showinfo("Voice Similarity Result", message)

    def split_btn():
        file = filedialog.askopenfilename(filetypes=[("WAV files", "*.wav")])
        if not file:
            return
        chunk_dur = int(chunk_entry.get())
        thread = threading.Thread(target=split_audio, args=(file, DATASET_PATH, chunk_dur))
        thread.start()

    def speak_btn():
        text = text_entry.get()
        if text:
            speak_text(text)

    def clear_btn():
        import shutil
        if messagebox.askyesno("Clear Dataset", "Delete all recordings in dataset?"):
            shutil.rmtree(DATASET_PATH)
            os.makedirs(DATASET_PATH, exist_ok=True)
            messagebox.showinfo("Done", "✅ Dataset cleared!")

    def list_btn():
        files = [f for f in os.listdir(DATASET_PATH) if f.endswith(".wav")]
        if files:
            message = f"Found {len(files)} files:\n\n" + "\n".join(files)
        else:
            message = "No recordings found!"
        messagebox.showinfo("Dataset Files", message)

    def on_mousewheel(event):
        canvas.yview_scroll(int(-1*(event.delta/120)), "units")

    root = tk.Tk()
    root.title("🎤 AI Voice Recognition Tool")
    root.geometry("500x800")
    root.configure(bg="#1e1e2e")
    
    # Create canvas and scrollbar
    canvas = tk.Canvas(root, bg="#1e1e2e", highlightthickness=0)
    scrollbar = ttk.Scrollbar(root, orient="vertical", command=canvas.yview)
    scrollable_frame = tk.Frame(canvas, bg="#1e1e2e")
    
    scrollable_frame.bind("<Configure>", lambda e: canvas.configure(scrollregion=canvas.bbox("all")))
    canvas.create_window((0, 0), window=scrollable_frame, anchor="nw")
    canvas.configure(yscrollcommand=scrollbar.set)
    
    # Bind mousewheel for scrolling
    root.bind_all("<MouseWheel>", on_mousewheel)
    
    canvas.pack(side="left", fill="both", expand=True)
    scrollbar.pack(side="right", fill="y")

    # Header Section
    header_frame = tk.Frame(scrollable_frame, bg="#2a2d3a", padx=20, pady=15)
    header_frame.pack(fill="x", pady=(0, 20))
    
    tk.Label(header_frame, text="🎤 AI Voice Recognition Tool", font=("Segoe UI", 18, "bold"), 
             fg="#00d4ff", bg="#2a2d3a").pack()
    tk.Label(header_frame, text="Professional Voice Analysis & Recognition System", 
             font=("Segoe UI", 10), fg="#b0b0b0", bg="#2a2d3a").pack(pady=(5, 0))

    # Recording Section
    record_card = tk.Frame(scrollable_frame, bg="#2a2d3a", padx=20, pady=20, relief="raised", borderwidth=1)
    record_card.pack(fill="x", padx=20, pady=(0, 15))
    
    tk.Label(record_card, text="🎙️ Voice Recording", font=("Segoe UI", 14, "bold"), 
             fg="#ffffff", bg="#2a2d3a").pack(anchor="w", pady=(0, 15))
    
    # Filename Row
    input_frame = tk.Frame(record_card, bg="#2a2d3a")
    input_frame.pack(fill="x", pady=(0, 10))
    
    tk.Label(input_frame, text="Filename:", font=("Segoe UI", 10, "bold"), 
             fg="#ffffff", bg="#2a2d3a").grid(row=0, column=0, sticky="w", pady=5)
    file_name_entry = tk.Entry(input_frame, font=("Segoe UI", 10), width=25, bg="#3a3d4a", 
                              fg="#ffffff", insertbackground="#ffffff", relief="flat", borderwidth=2)
    file_name_entry.grid(row=0, column=1, sticky="ew", padx=(10, 0), pady=5)

    # Duration Row
    tk.Label(input_frame, text="Duration:", font=("Segoe UI", 10, "bold"), 
             fg="#ffffff", bg="#2a2d3a").grid(row=1, column=0, sticky="w", pady=5)
    duration_entry = tk.Entry(input_frame, font=("Segoe UI", 10), width=25, bg="#3a3d4a", 
                             fg="#ffffff", insertbackground="#ffffff", relief="flat", borderwidth=2)
    duration_entry.insert(0, "10")
    duration_entry.grid(row=1, column=1, sticky="ew", padx=(10, 0), pady=5)

    # Noise Reduction Checkbox
    noise_reduction_var = tk.BooleanVar(value=True)
    tk.Checkbutton(record_card, text="🔇 Enable Noise Reduction", variable=noise_reduction_var, 
                   font=("Segoe UI", 9), fg="#ffffff", bg="#2a2d3a", selectcolor="#2a2d3a", 
                   activebackground="#2a2d3a", activeforeground="#ffffff").pack(anchor="w", pady=(5, 15))

    # Progress Bar Row
    progress_frame = tk.Frame(record_card, bg="#2a2d3a")
    progress_frame.pack(fill="x", pady=(0, 15))
    
    tk.Label(progress_frame, text="Recording Progress:", font=("Segoe UI", 10, "bold"), 
             fg="#ffffff", bg="#2a2d3a").grid(row=0, column=0, columnspan=2, sticky="w", pady=(0, 8))
    
    style = ttk.Style()
    style.configure("green.Horizontal.TProgressbar", background="#00ff88", troughcolor="#3a3d4a", 
                   borderwidth=0, lightcolor="#00ff88", darkcolor="#00ff88")
    progress_bar = ttk.Progressbar(progress_frame, style="green.Horizontal.TProgressbar", 
                                  mode='determinate', length=350, maximum=100)
    progress_bar.grid(row=1, column=0, columnspan=2, sticky="ew", pady=(0, 5))
    
    progress_label = tk.Label(progress_frame, text="0%", font=("Segoe UI", 9, "bold"), 
                             fg="#00ff88", bg="#2a2d3a")
    progress_label.grid(row=1, column=2, padx=(10, 0))

    # Record Button
    tk.Button(record_card, text="🎤 START RECORDING", command=record_btn, 
              font=("Segoe UI", 12, "bold"), bg="#00d4ff", fg="#1e1e2e", 
              activebackground="#0099cc", activeforeground="#ffffff", 
              relief="flat", borderwidth=0, padx=20, pady=12, cursor="hand2").pack(fill="x", pady=(10, 0))

    # Dataset Management Section
    dataset_card = tk.Frame(scrollable_frame, bg="#2a2d3a", padx=20, pady=20, relief="raised", borderwidth=1)
    dataset_card.pack(fill="x", padx=20, pady=(0, 15))
    
    tk.Label(dataset_card, text="📊 Dataset Management", font=("Segoe UI", 14, "bold"), 
             fg="#ffffff", bg="#2a2d3a").pack(anchor="w", pady=(0, 15))

    # Dataset Buttons
    btn_frame = tk.Frame(dataset_card, bg="#2a2d3a")
    btn_frame.pack(fill="x")
    
    tk.Button(btn_frame, text="📈 Build Dataset", command=build_btn, 
              font=("Segoe UI", 10, "bold"), bg="#4CAF50", fg="#ffffff", 
              activebackground="#45a049", relief="flat", borderwidth=0, 
              padx=15, pady=8, cursor="hand2").grid(row=0, column=0, padx=(0, 5), pady=(0, 5), sticky="ew")
    
    tk.Button(btn_frame, text="🔍 Test Similarity", command=test_btn, 
              font=("Segoe UI", 10, "bold"), bg="#FF9800", fg="#ffffff", 
              activebackground="#e68900", relief="flat", borderwidth=0, 
              padx=15, pady=8, cursor="hand2").grid(row=0, column=1, padx=(5, 0), pady=(0, 5), sticky="ew")
    
    tk.Button(btn_frame, text="📁 View Files", command=list_btn, 
              font=("Segoe UI", 10, "bold"), bg="#673AB7", fg="#ffffff", 
              activebackground="#5e35b1", relief="flat", borderwidth=0, 
              padx=15, pady=8, cursor="hand2").grid(row=1, column=0, padx=(0, 5), pady=(5, 0), sticky="ew")
    
    tk.Button(btn_frame, text="🗑️ Clear Dataset", command=clear_btn, 
              font=("Segoe UI", 10, "bold"), bg="#F44336", fg="#ffffff", 
              activebackground="#d32f2f", relief="flat", borderwidth=0, 
              padx=15, pady=8, cursor="hand2").grid(row=1, column=1, padx=(5, 0), pady=(5, 0), sticky="ew")

    # Audio Processing Section
    process_card = tk.Frame(scrollable_frame, bg="#2a2d3a", padx=20, pady=20, relief="raised", borderwidth=1)
    process_card.pack(fill="x", padx=20, pady=(0, 15))
    
    tk.Label(process_card, text="⚙️ Audio Processing", font=("Segoe UI", 14, "bold"), 
             fg="#ffffff", bg="#2a2d3a").pack(anchor="w", pady=(0, 15))

    # Split Chunks Section
    split_frame = tk.Frame(process_card, bg="#2a2d3a")
    split_frame.pack(fill="x", pady=(0, 15))
    
    tk.Label(split_frame, text="Chunk Duration (seconds):", font=("Segoe UI", 10), 
             fg="#ffffff", bg="#2a2d3a").grid(row=0, column=0, sticky="w", pady=(0, 5))
    chunk_entry = tk.Entry(split_frame, font=("Segoe UI", 10), width=15, bg="#3a3d4a", 
                          fg="#ffffff", insertbackground="#ffffff", relief="flat", borderwidth=2)
    chunk_entry.insert(0, "5")
    chunk_entry.grid(row=0, column=1, sticky="w", padx=(10, 0), pady=(0, 5))

    tk.Button(process_card, text="✂️ Split Audio File", command=split_btn, 
              font=("Segoe UI", 11, "bold"), bg="#E91E63", fg="#ffffff", 
              activebackground="#c2185b", relief="flat", borderwidth=0, 
              padx=15, pady=10, cursor="hand2").pack(fill="x")

    # Text-to-Speech Section
    tts_card = tk.Frame(scrollable_frame, bg="#2a2d3a", padx=20, pady=20, relief="raised", borderwidth=1)
    tts_card.pack(fill="x", padx=20, pady=(0, 20))
    
    tk.Label(tts_card, text="🔊 Text to Speech", font=("Segoe UI", 14, "bold"), 
             fg="#ffffff", bg="#2a2d3a").pack(anchor="w", pady=(0, 15))
    
    # Text Entry
    text_entry = tk.Entry(tts_card, font=("Segoe UI", 10), bg="#3a3d4a", 
                         fg="#ffffff", insertbackground="#ffffff", relief="flat", borderwidth=2)
    text_entry.pack(fill="x", pady=(0, 10))

    # Speak Button
    tk.Button(tts_card, text="🔊 Speak Text", command=speak_btn, 
              font=("Segoe UI", 11, "bold"), bg="#9C27B0", fg="#ffffff", 
              activebackground="#7b1fa2", relief="flat", borderwidth=0, 
              padx=15, pady=10, cursor="hand2").pack(fill="x")

    # Footer
    footer_frame = tk.Frame(scrollable_frame, bg="#1e1e2e", padx=20, pady=10)
    footer_frame.pack(fill="x")
    
    tk.Label(footer_frame, text="© 2026 AI Voice Recognition Tool | Professional Edition", 
             font=("Segoe UI", 8), fg="#666666", bg="#1e1e2e").pack()

    # Configure column weights
    input_frame.columnconfigure(1, weight=1)
    progress_frame.columnconfigure(0, weight=1)
    btn_frame.columnconfigure(0, weight=1)
    btn_frame.columnconfigure(1, weight=1)

    root.mainloop()

if __name__ == "__main__":
    start_gui()
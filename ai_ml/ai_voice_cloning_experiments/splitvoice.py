import os
import librosa
import soundfile as sf
import noisereduce as nr
import numpy as np

# ========================
# SETTINGS - Customize Here
# ========================
INPUT_FILE = "your_recording.wav"  # Path to your long recording
OUTPUT_FOLDER = "dataset"           # Folder where chunks will be saved
CHUNK_DURATION = 5                  # Duration of each chunk in seconds (5-10)
SR = None                           # None = keep original sample rate
NOISE_SAMPLE_SEC = 2                # First X seconds used to estimate noise

# ========================
# CREATE OUTPUT FOLDER
# ========================
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

# ========================
# LOAD AUDIO
# ========================
audio, sr = librosa.load(INPUT_FILE, sr=SR)
total_duration = librosa.get_duration(y=audio, sr=sr)
print(f"Total duration: {total_duration:.2f} seconds, Sample rate: {sr}")

# ========================
# NOISE REDUCTION
# ========================
# Use first few seconds as noise profile
noise_sample = audio[:int(NOISE_SAMPLE_SEC * sr)]
reduced_noise_audio = nr.reduce_noise(y=audio, y_noise=noise_sample, sr=sr)
print("Noise reduction applied.")

# ========================
# SPLIT AND SAVE
# ========================
chunk_samples = int(CHUNK_DURATION * sr)
num_chunks = int(len(reduced_noise_audio) / chunk_samples) + 1

for i in range(num_chunks):
    start = i * chunk_samples
    end = start + chunk_samples
    chunk = reduced_noise_audio[start:end]

    if len(chunk) == 0:
        continue

    filename = os.path.join(OUTPUT_FOLDER, f"audio_{i+1:03d}.wav")
    sf.write(filename, chunk, sr)
    print(f"Saved {filename} ({len(chunk)/sr:.2f} sec)")

print("All chunks saved successfully with noise reduction!")
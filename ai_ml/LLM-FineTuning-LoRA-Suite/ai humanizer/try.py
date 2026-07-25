#!/usr/bin/env python3
"""
openrouter_dataset_generator.py
Generate dataset {"input": "...", "target": "..."} using OpenRouter AI models.
Supports multiple models for mixed humanized text output.
"""

import os
import json
import random
import requests
import pandas as pd
from tqdm import tqdm
from datetime import datetime

# ---------------- CONFIG ----------------
API_KEY = os.getenv("OPENROUTER_API_KEY", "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")  # or set in ENV
INPUT_FILE = "base_text.txt"
OUTPUT_DIR = "openrouter_dataset"
VARIATIONS_PER_LINE = 3

# You can mix multiple models (each will be randomly used)
MODELS = [
    # "gpt-4o-mini",          # OpenAI small
    # "mistralai/mixtral-8x7b",
    # "google/gemini-pro-1.5",
    # "anthropic/claude-3-haiku",
    "alibaba/tongyi-deepresearch-30b-a3b:free"
]

# ---------------- MODEL CALL FUNCTION ----------------
def call_openrouter(model, prompt):
    """Call OpenRouter API with the given model and prompt"""
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "HTTP-Referer": "http://localhost",
        "X-Title": "HumanizerDatasetGenerator"
    }
    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": "You are a dataset builder. Rewrite AI-generated text into a more natural, human-like version. Avoid robotic or repetitive language."},
            {"role": "user", "content": f"Humanize this AI text for a research dataset:\n\n{prompt}"}
        ]
    }

    try:
        r = requests.post("https://openrouter.ai/api/v1/chat/completions", headers=headers, json=payload)
        r.raise_for_status()
        data = r.json()
        return data["choices"][0]["message"]["content"].strip()
    except Exception as e:
        print(f"⚠️ API Error ({model}):", e)
        return None

# ---------------- DATA GENERATOR ----------------
def generate_dataset(input_lines, variations_per_line=3):
    dataset = []

    for line in tqdm(input_lines, desc="🧠 Generating humanized dataset"):
        base_text = line.strip()
        if not base_text:
            continue

        for _ in range(variations_per_line):
            model = MODELS
            human_text = call_openrouter(model, base_text)
            if human_text:
                dataset.append({
                    "input": base_text,
                    "target": human_text,
                })
    return dataset

# ---------------- SAVE ----------------
def save_dataset(pairs, out_dir=OUTPUT_DIR):
    os.makedirs(out_dir, exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    json_path = os.path.join(out_dir, f"humanized_{timestamp}.json")
    csv_path = os.path.join(out_dir, f"humanized_{timestamp}.csv")

    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(pairs, f, ensure_ascii=False, indent=2)

    pd.DataFrame(pairs).to_csv(csv_path, index=False, encoding="utf-8")

    print(f"\n✅ Saved dataset ({len(pairs)} samples):")
    print(" - JSON:", json_path)
    print(" - CSV: ", csv_path)

# ---------------- MAIN ----------------
def main():
    if not os.path.exists(INPUT_FILE):
        print(f"⚠️ No input file found: {INPUT_FILE}")
        with open(INPUT_FILE, "w", encoding="utf-8") as f:
            f.write("Artificial intelligence is changing how humans work.\n")
            f.write("Machine learning helps systems learn from data.\n")
            f.write("Researchers are studying how to make AI sound more human.\n")
        print("📝 Created sample input file base_text.txt")

    with open(INPUT_FILE, "r", encoding="utf-8") as f:
        lines = [ln.strip() for ln in f if ln.strip()]

    dataset = generate_dataset(lines, VARIATIONS_PER_LINE)
    save_dataset(dataset)

if __name__ == "__main__":
    main()

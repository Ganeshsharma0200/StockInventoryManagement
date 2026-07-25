#!/usr/bin/env python3
"""
auto_dataset_generator.py
Generates synthetic (AI → humanized) dataset from small seed text.
If no input file found, automatically generates a sample one.
"""

import os
import json
import random
import pandas as pd
from tqdm import tqdm
from datetime import datetime
from transformers import pipeline

# ---------------- CONFIG ----------------
INPUT_FILE = "base_text.txt"   # your input file (one line per base text)
OUTPUT_DIR = "generated_dataset"
VARIATIONS_PER_LINE = 5        # how many rewrites per input line
MODEL_NAME = "Vamsi/T5_Paraphrase_Paws"  # good paraphraser model

# ---------------- AUTO INPUT GENERATOR ----------------
def create_sample_input(file_path):
    """Creates a default input file if not found."""
    sample_lines = [
        "Artificial intelligence is transforming the modern world.",
        "Machine learning models rely on high-quality datasets.",
        "Researchers are exploring methods to humanize AI outputs.",
        "Large language models require significant computational power.",
        "Data preprocessing plays a crucial role in training performance.",
        "Ethical AI ensures fairness and transparency in decisions.",
        "Deep learning networks are inspired by human brain architecture.",
        "Fine-tuning pre-trained models improves domain-specific accuracy.",
        "Natural language processing helps computers understand human language.",
        "AI research is evolving rapidly with new innovations every year."
    ]
    with open(file_path, "w", encoding="utf-8") as f:
        f.write("\n".join(sample_lines))
    print(f"📝 Created a default input file with {len(sample_lines)} lines → {file_path}")

# ---------------- MAIN GENERATION LOGIC ----------------
def generate_variations(input_lines, variations_per_line=5):
    print(f"⚙️ Loading model: {MODEL_NAME} (first time may take a minute)...")
    paraphraser = pipeline(
        "text2text-generation",
        model=MODEL_NAME,
        device=0 if (os.getenv("CUDA_VISIBLE_DEVICES") or '') != '' else -1
    )

    dataset = []
    for line in tqdm(input_lines, desc="🔁 Generating dataset"):
        line = line.strip()
        if not line:
            continue
        prompt = f"paraphrase: {line}"
        try:
            outputs = paraphraser(prompt, max_length=256, num_return_sequences=variations_per_line)
            for o in outputs:
                humanized = o["generated_text"].strip()
                dataset.append({"ai_text": line, "human_text": humanized})
        except Exception as e:
            print("⚠️ Error on line:", e)
            continue
    return dataset

def save_dataset(pairs, out_dir=OUTPUT_DIR):
    os.makedirs(out_dir, exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    jsonl_path = os.path.join(out_dir, f"synthetic_{timestamp}.jsonl")
    csv_path = os.path.join(out_dir, f"synthetic_{timestamp}.csv")

    # JSONL
    with open(jsonl_path, "w", encoding="utf-8") as f:
        for p in pairs:
            f.write(json.dumps(p, ensure_ascii=False) + "\n")

    # CSV
    df = pd.DataFrame(pairs)
    df.to_csv(csv_path, index=False, encoding="utf-8")

    print(f"\n✅ Saved dataset with {len(pairs)} pairs:")
    print(" - JSONL:", jsonl_path)
    print(" - CSV:  ", csv_path)
    return jsonl_path, csv_path

# ---------------- MAIN FUNCTION ----------------
def main():
    if not os.path.exists(INPUT_FILE):
        print(f"⚠️ Input file '{INPUT_FILE}' not found.")
        create_sample_input(INPUT_FILE)

    with open(INPUT_FILE, "r", encoding="utf-8") as f:
        lines = [ln.strip() for ln in f if ln.strip()]

    print(f"📄 Found {len(lines)} base lines in {INPUT_FILE}")
    data = generate_variations(lines, VARIATIONS_PER_LINE)
    save_dataset(data)

if __name__ == "__main__":
    main()

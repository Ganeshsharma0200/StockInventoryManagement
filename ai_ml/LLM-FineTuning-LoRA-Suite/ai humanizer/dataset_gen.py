#!/usr/bin/env python3
"""
create_humanizer_dataset.py

Interactive tool to build a dataset of (ai_text, human_text) pairs.

Features:
- Load AI texts from a plain text file (one sentence per line) OR let user paste/enter manually.
- For each AI line: show it, let user type humanized version OR press Enter to auto-generate (if transformer model available).
- Optional simple rule-based auto-humanize fallback (fillers, contractions, emoji).
- Saves dataset as JSONL and CSV.
"""

import os
import sys
import json
import csv
import argparse
import random
from datetime import datetime

try:
    from transformers import pipeline
    TRANSFORMERS_AVAILABLE = True
except Exception:
    TRANSFORMERS_AVAILABLE = False

import pandas as pd

# ------------------ Config ------------------
DEFAULT_OUTPUT_DIR = "humanizer_dataset"
AUTO_MODEL_NAME = "Vamsi/T5_Paraphrase_Paws"  # common paraphrase model on HF (may be large)
# You can change AUTO_MODEL_NAME to "t5-small" for smaller downloads but quality differs.

# simple rule-based humanizer (fallback)
FILLERS = ["you know", "honestly", "actually", "to be honest", "I think", "kind of", "sort of"]
EMOJIS = ["😅", "🙂", "✨", "🤔", "👌", "😌"]
CONTRACTIONS_MAP = {
    "do not": "don't", "does not": "doesn't", "is not": "isn't", "are not": "aren't",
    "I am": "I'm", "I will": "I'll", "I would": "I'd", "cannot": "can't", "it is": "it's"
}

# ------------------ Helpers ------------------
def rule_based_humanize(text):
    """A quick heuristic to add human flavor."""
    words = text.split()
    # insert a filler somewhere if sentence is long enough
    if len(words) > 6 and random.random() < 0.6:
        i = random.randint(2, min(6, len(words)-1))
        words.insert(i, random.choice(FILLERS))
    out = " ".join(words)
    # apply some contractions
    for k, v in CONTRACTIONS_MAP.items():
        out = out.replace(k, v)
    # append small sigh/emoji sometimes
    if random.random() < 0.5:
        out = out + " " + random.choice(EMOJIS)
    # maybe add a short leading phrase
    if random.random() < 0.2:
        prefix = random.choice(["Honestly,", "Well,", "Look,", "TBH,"])
        out = prefix + " " + out
    return out

def safe_input(prompt=""):
    try:
        return input(prompt)
    except EOFError:
        return ""

# ------------------ Main flow ------------------
def build_dataset_from_file(input_path, use_autopara=True, model_name=AUTO_MODEL_NAME, max_auto=1):
    # load lines
    with open(input_path, "r", encoding="utf-8") as f:
        lines = [ln.strip() for ln in f if ln.strip()]
    return build_dataset_from_list(lines, use_autopara=use_autopara, model_name=model_name, max_auto=max_auto)

def build_dataset_from_list(lines, use_autopara=True, model_name=AUTO_MODEL_NAME, max_auto=1):
    print(f"\nTotal input lines: {len(lines)}\n")

    # optionally initialize pipeline
    paraphraser = None
    if use_autopara and TRANSFORMERS_AVAILABLE:
        try:
            print("Loading paraphrase model (this may take time if not cached)...")
            paraphraser = pipeline("text2text-generation", model=model_name, device=0 if (os.getenv("CUDA_VISIBLE_DEVICES") or '') != '' else -1)
            print("Paraphrase pipeline ready.")
        except Exception as e:
            print("Auto-paraphrase model failed to load:", e)
            paraphraser = None

    data_pairs = []
    idx = 0
    for line in lines:
        idx += 1
        print("-" * 80)
        print(f"[{idx}/{len(lines)}] AI text:\n{line}\n")
        user_choice = safe_input("Type humanized text OR press Enter to auto-generate / suggestion (or type 'skip' to skip): ").strip()
        human_text = None

        if user_choice.lower() == "skip":
            print("Skipped.\n")
            continue

        if user_choice != "":
            human_text = user_choice
        else:
            # Try model paraphrase first (if available)
            if paraphraser is not None:
                try:
                    # Prepare prompt for some models: many T5 paraphrase models expect "paraphrase: {text} </s>"
                    prompt = f"paraphrase: {line}"
                    out = paraphraser(prompt, max_length=256, num_return_sequences=max_auto)
                    # if returns list, pick first
                    if isinstance(out, list) and len(out) > 0:
                        gen = out[0].get("generated_text") if isinstance(out[0], dict) else str(out[0])
                        human_text = gen.strip()
                        print("\nAuto-paraphrase suggestion:\n", human_text)
                        confirm = safe_input("Press Enter to accept, or type your edit: ").strip()
                        if confirm != "":
                            human_text = confirm
                    else:
                        # fallback to rule-based
                        human_text = rule_based_humanize(line)
                        print("\nRule-based suggestion:\n", human_text)
                except Exception as e:
                    print("Paraphrase failed (exception):", e)
                    human_text = rule_based_humanize(line)
                    print("\nRule-based suggestion:\n", human_text)
            else:
                # paraphraser not available -> rule-based
                human_text = rule_based_humanize(line)
                print("\nRule-based suggestion:\n", human_text)
                confirm = safe_input("Press Enter to accept, or type your edit: ").strip()
                if confirm != "":
                    human_text = confirm

        # final confirmation
        print("\nFinal pair:")
        print("AI  =>", line)
        print("HUM =>", human_text)
        ok = safe_input("Save this pair? (Y/n): ").strip().lower()
        if ok == "" or ok == "y" or ok == "yes":
            data_pairs.append({"ai_text": line, "human_text": human_text})
            print("Saved.\n")
        else:
            print("Not saved.\n")

    return data_pairs

def save_dataset(pairs, out_dir=DEFAULT_OUTPUT_DIR):
    os.makedirs(out_dir, exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    jsonl_path = os.path.join(out_dir, f"humanizer_{timestamp}.jsonl")
    csv_path = os.path.join(out_dir, f"humanizer_{timestamp}.csv")

    # JSONL
    with open(jsonl_path, "w", encoding="utf-8") as f:
        for p in pairs:
            f.write(json.dumps(p, ensure_ascii=False) + "\n")

    # CSV using pandas
    df = pd.DataFrame(pairs)
    df.to_csv(csv_path, index=False, encoding="utf-8")

    print(f"\nSaved {len(pairs)} pairs to:")
    print(" - JSONL:", jsonl_path)
    print(" - CSV:  ", csv_path)
    return jsonl_path, csv_path

# ------------------ CLI ------------------
def main():
    parser = argparse.ArgumentParser(description="Interactive dataset creator for AI->Humanized text pairs.")
    parser.add_argument("--input", "-i", help="Path to input text file (one AI sentence per line). If not provided, manual entry mode starts.", default=None)
    parser.add_argument("--no-auto", action="store_true", help="Disable auto-paraphrase attempts. Use only rule-based suggestions.")
    parser.add_argument("--model", help="Hugging Face model name to use for auto-paraphrase (if transformers installed).", default=AUTO_MODEL_NAME)
    parser.add_argument("--max-auto", type=int, help="Number of paraphrase candidates to request (default 1).", default=1)
    args = parser.parse_args()

    # Load lines either from file or manual
    if args.input:
        if not os.path.exists(args.input):
            print("Input file not found:", args.input)
            sys.exit(1)
        pairs = build_dataset_from_file(args.input, use_autopara=(not args.no_auto), model_name=args.model, max_auto=args.max_auto)
    else:
        print("Manual entry mode. Enter AI-style lines (empty line to finish).")
        lines = []
        while True:
            ln = safe_input("> ").rstrip("\n")
            if ln.strip() == "":
                break
            lines.append(ln)
        if not lines:
            print("No lines provided. Exiting.")
            sys.exit(0)
        pairs = build_dataset_from_list(lines, use_autopara=(not args.no_auto), model_name=args.model, max_auto=args.max_auto)

    if pairs:
        save_dataset(pairs)
    else:
        print("No pairs collected. Nothing to save.")

if __name__ == "__main__":
    main()

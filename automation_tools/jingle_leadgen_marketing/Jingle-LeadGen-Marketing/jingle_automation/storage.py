from __future__ import annotations

import csv
import json
import re
from datetime import datetime
from pathlib import Path

import numpy as np


def safe_filename(value: str, fallback: str = "item") -> str:
    cleaned = re.sub(r"[^A-Za-z0-9._-]+", "_", value).strip("_")
    return cleaned[:90] or fallback


def today_stamp() -> str:
    return datetime.now().strftime("%Y-%m-%d")


def load_niches(path: Path) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))


def select_next_niche(niches_path: Path, state_path: Path) -> dict[str, str]:
    niches = load_niches(niches_path)
    if not niches:
        raise RuntimeError(f"No niches found in {niches_path}")

    state = {"last_index": -1}
    if state_path.exists():
        state = json.loads(state_path.read_text(encoding="utf-8"))

    next_index = (int(state.get("last_index", -1)) + 1) % len(niches)
    state_path.parent.mkdir(parents=True, exist_ok=True)
    state_path.write_text(json.dumps({"last_index": next_index}, indent=2), encoding="utf-8")
    return niches[next_index]


def select_random_row(csv_path: Path) -> dict[str, str]:
    rows = load_niches(csv_path)
    if not rows:
        raise RuntimeError(f"No rows found in {csv_path}")
    index = int(np.random.default_rng().integers(0, len(rows)))
    return rows[index]


def save_raw_json(path: Path, data: object) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
    return path

# fastapi_receipt_ocr_baseline.py
"""
Single-file FastAPI app:
- /api/scan        : POST image file -> returns OCR fields + predicted category (if model exists)
- /api/train       : POST with query param csv_path -> trains model from CSV file path (server-side)
- /api/train-upload: POST upload CSV file -> trains model from uploaded CSV (recommended)
- /                : root
"""

import os
import re
import tempfile
from typing import Optional, Any, Dict

from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import uvicorn

import numpy as np
from PIL import Image
import pytesseract
import cv2
import pandas as pd
import joblib

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import LabelEncoder

# -------------------
# Config / paths
# -------------------
MODEL_DIR = "models"
os.makedirs(MODEL_DIR, exist_ok=True)
MODEL_PATH = os.path.join(MODEL_DIR, "category_model.pkl")
TFIDF_PATH = os.path.join(MODEL_DIR, "tfidf.joblib")
ENCODER_PATH = os.path.join(MODEL_DIR, "label_encoder.joblib")

# -------------------
# FastAPI app
# -------------------
app = FastAPI(title="Receipt OCR + Baseline Categorizer (Single-file)")

# -------------------
# Image preprocessing + OCR
# -------------------
def preprocess_image_pil(pil_image: Image.Image) -> Any:
    img = np.array(pil_image.convert("RGB"))
    gray = cv2.cvtColor(img, cv2.COLOR_RGB2GRAY)
    h, w = gray.shape
    max_w = 1024
    if w > max_w:
        new_h = int(max_w * h / w)
        gray = cv2.resize(gray, (max_w, new_h), interpolation=cv2.INTER_AREA)
    gray = cv2.GaussianBlur(gray, (3, 3), 0)
    try:
        th = cv2.adaptiveThreshold(gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
                                   cv2.THRESH_BINARY, 11, 2)
    except Exception:
        th = gray
    return th

def ocr_image_to_text(image_array: Any) -> str:
    pil = Image.fromarray(image_array)
    text = pytesseract.image_to_string(pil)
    return text

# -------------------
# Heuristic parsing
# -------------------
def find_amounts(text: str):
    amt_regex = r"\b\$?€?₹?£?\s?\d{1,3}(?:[\,\d{3}]*)?(?:\.\d{1,2})?\b"
    matches = re.findall(amt_regex, text.replace('\n', ' '))
    cleaned = [m.strip() for m in matches]
    parsed = []
    for s in cleaned:
        cs = re.sub(r"[^0-9\.\-]", "", s)
        try:
            parsed.append(float(cs))
        except Exception:
            continue
    return parsed

def find_date(text: str):
    date_patterns = [
        r"\b(\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2})\b",
        r"\b(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\b",
        r"\b(\d{1,2}\s+[A-Za-z]{3,}\s+\d{2,4})\b",
    ]
    for p in date_patterns:
        m = re.search(p, text)
        if m:
            return m.group(1)
    return None

def find_vendor(text: str):
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    for ln in lines[:6]:
        low = ln.lower()
        if any(k in low for k in ["invoice", "receipt", "tax", "gst"]):
            continue
        if re.match(r"^[0-9\s\-\:,.\/]+$", ln):
            continue
        return ln
    return None

def heuristic_parse(text: str) -> Dict[str, Any]:
    amounts = find_amounts(text)
    total = max(amounts) if amounts else None
    date = find_date(text)
    vendor = find_vendor(text)
    return {"vendor": vendor, "date": date, "total": total, "amounts": amounts}

# -------------------
# Model util: save / load / predict
# -------------------
def save_model_obj(model, vectorizer, encoder):
    joblib.dump(model, MODEL_PATH)
    joblib.dump(vectorizer, TFIDF_PATH)
    joblib.dump(encoder, ENCODER_PATH)

def load_model_objs():
    if not (os.path.exists(MODEL_PATH) and os.path.exists(TFIDF_PATH) and os.path.exists(ENCODER_PATH)):
        return None, None, None
    model = joblib.load(MODEL_PATH)
    vec = joblib.load(TFIDF_PATH)
    enc = joblib.load(ENCODER_PATH)
    return model, vec, enc

def predict_category_from_text(text: str):
    model, vec, enc = load_model_objs()
    if model is None:
        return {"category": None, "confidence": None, "note": "No trained model found"}
    X = vec.transform([text])
    probs = model.predict_proba(X)[0]
    idx = int(np.argmax(probs))
    label_num = idx
    label_name = enc.inverse_transform([label_num])[0]
    return {"category": str(label_name), "confidence": float(probs[idx])}

# -------------------
# Training logic (from CSV path)
# -------------------
def train_baseline_from_csv_path(csv_path: str, test_size: float = 0.2):
    if not os.path.exists(csv_path):
        raise FileNotFoundError(f"CSV file not found: {csv_path}")
    df = pd.read_csv(csv_path)
    # Accept common column names
    if 'text' in df.columns:
        X = df['text'].fillna('').astype(str)
    elif 'description' in df.columns:
        X = df['description'].fillna('').astype(str)
    else:
        # fallback: join all columns
        X = df.astype(str).agg(' '.join, axis=1)

    # label column
    if 'label' in df.columns:
        y = df['label'].astype(str)
    elif 'category' in df.columns:
        y = df['category'].astype(str)
    else:
        raise ValueError("CSV must contain 'label' or 'category' column")

    # encode text labels to numbers
    le = LabelEncoder()
    y_enc = le.fit_transform(y)

    # If dataset too small for stratify, skip stratify
    try:
        Xtr, Xte, ytr, yte = train_test_split(X, y_enc, test_size=test_size, random_state=42, stratify=y_enc)
    except Exception:
        Xtr, Xte, ytr, yte = train_test_split(X, y_enc, test_size=test_size, random_state=42)

    vec = TfidfVectorizer(max_features=10000, ngram_range=(1,2))
    Xtr_vec = vec.fit_transform(Xtr)
    Xte_vec = vec.transform(Xte)

    clf = LogisticRegression(max_iter=400)
    clf.fit(Xtr_vec, ytr)

    # Save model + artifacts
    save_model_obj(clf, vec, le)

    # Accuracy
    acc = clf.score(Xte_vec, yte)
    return {"accuracy": float(acc), "categories": list(le.classes_)}

# -------------------
# Routes
# -------------------
class ScanResponse(BaseModel):
    vendor: Optional[str]
    date: Optional[str]
    total: Optional[float]
    category: Optional[str]
    confidence: Optional[float]
    raw_text: Optional[str]

@app.post("/api/scan", response_model=ScanResponse)
async def scan_receipt(file: UploadFile = File(...)):
    # Save temp
    suffix = os.path.splitext(file.filename or "")[1] or ".jpg"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        tmp_path = tmp.name
        tmp.write(await file.read())
    try:
        pil = Image.open(tmp_path).convert("RGB")
        img = preprocess_image_pil(pil)
        text = ocr_image_to_text(img)
        parsed = heuristic_parse(text)
        pred = predict_category_from_text(text)
        response = {
            "vendor": parsed.get("vendor"),
            "date": parsed.get("date"),
            "total": parsed.get("total"),
            "category": pred.get("category"),
            "confidence": pred.get("confidence"),
            "raw_text": text
        }
        return JSONResponse(status_code=200, content=response)
    finally:
        try:
            os.unlink(tmp_path)
        except Exception:
            pass

import traceback
@app.post("/api/train")
async def train_endpoint(csv_path: str = "me.csv"):
    try:
        report = train_baseline_from_csv_path("me.csv")
        print("✅ TRAIN REPORT:", report)
        return {"status": "trained", "report": report}
    except Exception as e:
        print("❌ TRAIN ERROR:", e)
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/train-upload")
async def train_upload(file: UploadFile = File(...)):
    # Upload CSV directly (recommended) — no path quoting problems
    with tempfile.NamedTemporaryFile(delete=False, suffix=".csv") as tmp:
        tmp_path = tmp.name
        tmp.write(await file.read())
    try:
        report = train_baseline_from_csv_path(tmp_path)
        return {"status": "trained", "report": report}
    finally:
        try:
            os.unlink(tmp_path)
        except Exception:
            pass

@app.get("/")
async def root():
    return {"msg": "Receipt OCR + Baseline Categorizer — use /api/scan or /api/train-upload"}

# -------------------
# Run
# -------------------
if __name__ == "__main__":
    uvicorn.run("fastapi_receipt_ocr_baseline:app", host="0.0.0.0", port=8000, reload=True)

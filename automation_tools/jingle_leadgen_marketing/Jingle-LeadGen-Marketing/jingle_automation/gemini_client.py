from __future__ import annotations

import json
import re
from typing import Any

import requests


GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models"


class GeminiClient:
    def __init__(self, api_key: str, timeout: int = 180) -> None:
        if not api_key:
            raise RuntimeError("GEMINI_API_KEY is missing. Add it to .env first.")
        self.api_key = api_key
        self.timeout = timeout

    def _post(self, model: str, payload: dict[str, Any]) -> dict[str, Any]:
        url = f"{GEMINI_BASE_URL}/{model}:generateContent"
        response = requests.post(
            url,
            headers={"Content-Type": "application/json", "x-goog-api-key": self.api_key},
            json=payload,
            timeout=self.timeout,
        )
        if response.status_code >= 400:
            raise RuntimeError(f"Gemini API error {response.status_code}: {response.text}")
        return response.json()

    @staticmethod
    def _parts(data: dict[str, Any]) -> list[dict[str, Any]]:
        candidates = data.get("candidates") or []
        if not candidates:
            return []
        return candidates[0].get("content", {}).get("parts", []) or []

    @classmethod
    def _extract_text(cls, data: dict[str, Any]) -> str:
        chunks: list[str] = []
        for part in cls._parts(data):
            if part.get("text"):
                chunks.append(str(part["text"]))
        return "\n".join(chunks).strip()

    def generate_text(self, model: str, prompt: str, *, temperature: float = 0.7) -> str:
        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": temperature},
        }
        return self._extract_text(self._post(model, payload))

    def generate_json(self, model: str, prompt: str, *, temperature: float = 0.7) -> dict[str, Any]:
        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": temperature, "responseMimeType": "application/json"},
        }
        text = self._extract_text(self._post(model, payload))
        return _parse_json(text)

def _parse_json(text: str) -> dict[str, Any]:
    stripped = text.strip()
    if stripped.startswith("```"):
        stripped = re.sub(r"^```(?:json)?", "", stripped, flags=re.IGNORECASE).strip()
        stripped = re.sub(r"```$", "", stripped).strip()
    try:
        return json.loads(stripped)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", stripped, flags=re.DOTALL)
        if match:
            return json.loads(match.group(0))
        raise

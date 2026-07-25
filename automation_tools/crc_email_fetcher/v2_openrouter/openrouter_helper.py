import os
import json
import requests

# 🔹 Load API key from environment or config.json
API_KEY = os.getenv("OPENROUTER_API_KEY")
if not API_KEY:
    try:
        with open("config.json") as f:
            CONFIG = json.load(f)
            API_KEY = CONFIG.get("openrouter_api_key")
    except FileNotFoundError:
        pass

if not API_KEY:
    raise RuntimeError("❌ OPENROUTER_API_KEY not set")

# 🔹 Define the API endpoint
API_URL = "https://openrouter.ai/api/v1"

def analyze_email(email_text: str) -> dict:
    """
    Extract structured info from a campus recruitment email.
    Returns a Python dict.
    """
    prompt = f"""
    Extract structured info from the following campus recruitment email.

    Email:
    ---
    {email_text}
    ---

    Return ONLY valid JSON:
    {{
      "company_name": "...",
      "role": "...",
      "location": "...",
      "salary": "...",
      "last_date_to_apply": "...",
      "registration_link": "...",
      "skills_required": ["...", "..."],
      "bond_or_tenure": "...",
      "summary": "..."
    }}
    """

    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json",
    }

    data = {
        "model": "x-ai/grok-4-fast:free",
        "messages": [
            {"role": "system", "content": "You are a precise information extractor."},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0,
        "max_tokens": 600,
        "response_format": {"type": "json_object"}
    }

    response = requests.post(API_URL, headers=headers, json=data)
    response.raise_for_status()  # Will raise an HTTPError for bad responses

    result = response.json()
    return result

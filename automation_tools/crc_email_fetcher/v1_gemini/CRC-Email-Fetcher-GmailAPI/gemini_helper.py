# gemini_helper.py

import google.generativeai as genai
import json
from prompt_templates import EXTRACTION_PROMPT

# Load API key
with open("config.json", "r") as f:
    import json as _json
    CONFIG = _json.load(f)

genai.configure(api_key=CONFIG["gemini_api_key"])

model = genai.GenerativeModel("gemini-1.5-flash")


def analyze_email(email_text: str) -> dict:
    """
    Email text ko Gemini LLM ke through analyze karke structured JSON return karta hai.
    """
    prompt = EXTRACTION_PROMPT.format(email_text=email_text)

    response = model.generate_content(prompt)

    raw_text = response.text.strip()

    # Try JSON parsing
    try:
        data = json.loads(raw_text)
    except json.JSONDecodeError:
        # Agar Gemini thoda ganda JSON de de, to safe parsing
        try:
            fixed = raw_text[raw_text.find("{") : raw_text.rfind("}") + 1]
            data = json.loads(fixed)
        except Exception:
            data = {"error": "Invalid JSON response", "raw": raw_text}

    return data


# Debug testing
# if __name__ == "__main__":
#     test_email = """
#     Dear Students,
#     We are glad to announce Infosys Off Campus Drive.
#     Role: Systems Engineer
#     Location: PAN India
#     CTC: 3.6 LPA
#     Last Date to Apply: 30th Sept 2025
#     Skills: Java, SQL, Problem Solving
#     Bond: 1 year service agreement
#     Apply here: https://infosys.com/apply
#     """

#     result = analyze_email(test_email)
#     print("== Extracted JSON ==")
#     print(json.dumps(result, indent=2))

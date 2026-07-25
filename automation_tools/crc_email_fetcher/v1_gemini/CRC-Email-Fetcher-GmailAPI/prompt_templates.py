EXTRACTION_PROMPT = """
You are an AI assistant that extracts structured information from campus recruitment emails.
Analyze the following email carefully and return ONLY a valid JSON (no extra text, no explanation).

Email:
{email_text}

Extract the following fields in JSON format:
{{
  "company_name": "string",
  "role": "string",
  "location": "string",
  "salary": "string",
  "last_date_to_apply": "string (YYYY-MM-DD if possible)",
  "registration_link": "string (if any, else N/A)",
  "skills_required": ["list", "of", "skills"],
  "bond_or_tenure": "string (mention bond, fixed tenure, security fees if any, else 'None')",
  "summary": "short summary of the opportunity in 2–3 lines"
}}

⚠️ Rules:
- Always return clean JSON only (no Markdown, no explanations).
- If data is missing in email, return "N/A" for that field.
- For "skills_required", infer from context (e.g., Java, Python, Communication Skills).
- For "bond_or_tenure", clearly mention if there is a bond, tenure, or upfront fees. If not found, return "None".
"""

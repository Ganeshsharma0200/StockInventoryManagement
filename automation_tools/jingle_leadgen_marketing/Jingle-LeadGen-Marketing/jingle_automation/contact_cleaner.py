from __future__ import annotations

from .gemini_client import GeminiClient


def gemini_validate_emails(
    *,
    gemini: GeminiClient,
    model: str,
    business_name: str,
    website: str,
    raw_text: str,
    raw_emails: list[str],
) -> list[str]:
    if not raw_emails:
        return []

    prompt = f"""
You are a business contact extraction assistant.
Given a website URL, business name, raw website text, and raw emails found by regex, return only valid JSON with business_name, website, and emails.
Do not guess emails.
Only include emails found in the raw input.
Prefer business contact emails such as hello, info, contact, sales, support, office, team, or same-domain addresses.
Remove fake, placeholder, no-reply, personal-looking, image-file, and unrelated third-party emails.

Required JSON output:
{{
  "business_name": "",
  "website": "",
  "emails": []
}}

Business Name: {business_name}
Website: {website}
Raw emails found by regex:
{raw_emails}

Raw website text:
{raw_text[:30000]}
""".strip()

    data = gemini.generate_json(model, prompt, temperature=0.0)
    proposed = data.get("emails") if isinstance(data, dict) else []
    if not isinstance(proposed, list):
        return raw_emails

    raw_lookup = {email.strip().lower(): email for email in raw_emails}
    validated: list[str] = []
    for value in proposed:
        email = str(value).strip().lower()
        if email in raw_lookup and raw_lookup[email] not in validated:
            validated.append(raw_lookup[email])
    return validated or raw_emails

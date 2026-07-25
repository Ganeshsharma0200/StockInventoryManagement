from __future__ import annotations

import csv
from pathlib import Path
from typing import Any

from .config import Settings
from .email_finder import find_public_emails
from .gemini_client import GeminiClient
from .prompts import business_description_from_text_prompt, jingle_prompt, sales_email_prompt
from .storage import save_raw_json, safe_filename, today_stamp


ASSET_HEADERS = [
    "Business Name",
    "Website",
    "Emails",
    "Business Description",
    "Voice Type",
    "Vocal Style",
    "Instrumental/Genre Cues",
    "Jingle Lyrics",
    "Outro",
    "Best 10-15 Second Trim Section",
    "Email Subject",
    "Email Body",
    "Payment Page Description",
    "Status",
    "Date Added",
]


def generate_assets_from_leads(
    *,
    settings: Settings,
    input_csv: Path,
    output_csv: Path,
    limit: int,
    start_at: int = 1,
    delay_seconds: float = 0.0,
) -> tuple[int, int]:
    import time

    if not input_csv.exists():
        raise RuntimeError(f"Lead CSV not found: {input_csv}")

    gemini = GeminiClient(settings.gemini_api_key)
    leads = _read_leads(input_csv)
    leads = leads[max(0, start_at - 1) :]
    processed = _processed_keys(output_csv)

    output_csv.parent.mkdir(parents=True, exist_ok=True)
    exists = output_csv.exists()
    added = 0
    skipped = 0

    with output_csv.open("a", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=ASSET_HEADERS)
        if not exists:
            writer.writeheader()

        for lead in leads:
            if added >= limit:
                break
            key = _lead_key(lead)
            if key in processed:
                skipped += 1
                continue

            business_name = lead.get("Business Name", "").strip()
            website = lead.get("Website", "").strip()
            emails = lead.get("Emails", "").strip()
            if not business_name or not website or not emails or emails == "Not Found":
                skipped += 1
                continue

            print(f"Generating assets for {business_name}")
            try:
                site = find_public_emails(website, max_pages=8)
                website_text = site.raw_text or f"{business_name} official website: {website}"
                text_models = _text_models(settings)
                description = _generate_text_with_fallback(
                    gemini,
                    text_models,
                    business_description_from_text_prompt(website, business_name, website_text),
                    temperature=0.35,
                )
                jingle = _generate_json_with_fallback(
                    gemini,
                    text_models,
                    jingle_prompt(description, website, business_name),
                    temperature=0.85,
                )
                raw_key = safe_filename(f"{today_stamp()}_{business_name}")
                save_raw_json(settings.output_dir / "raw" / f"{raw_key}_jingle.json", jingle)

                lyrics = str(jingle.get("final_lyrics", ""))[:700]
                sales = _generate_json_with_fallback(
                    gemini,
                    text_models,
                    sales_email_prompt(description, lyrics, business_name, settings.payment_url),
                    temperature=0.7,
                )
                save_raw_json(settings.output_dir / "raw" / f"{raw_key}_sales.json", sales)
                subject, body, payment_description = _first_email_output(sales)

                writer.writerow(
                    {
                        "Business Name": business_name,
                        "Website": website,
                        "Emails": emails,
                        "Business Description": description,
                        "Voice Type": jingle.get("voice_type", ""),
                        "Vocal Style": jingle.get("vocal_style", ""),
                        "Instrumental/Genre Cues": jingle.get("instrumental_genre_cues", ""),
                        "Jingle Lyrics": lyrics,
                        "Outro": jingle.get("outro", ""),
                        "Best 10-15 Second Trim Section": jingle.get("best_10_15_second_trim_section", ""),
                        "Email Subject": subject,
                        "Email Body": body,
                        "Payment Page Description": payment_description,
                        "Status": "Assets Ready",
                        "Date Added": today_stamp(),
                    }
                )
                added += 1
                processed.add(key)
                if delay_seconds:
                    time.sleep(delay_seconds)
            except RuntimeError as exc:
                message = str(exc)
                if "429" in message or "RESOURCE_EXHAUSTED" in message:
                    print("Gemini quota is exhausted. Stop now and rerun when quota resets.")
                    break
                print(f"Skipped {business_name}: {exc}")
                skipped += 1
            except Exception as exc:
                print(f"Skipped {business_name}: {exc}")
                skipped += 1

    return added, skipped


def _read_leads(path: Path) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))


def _processed_keys(path: Path) -> set[tuple[str, str]]:
    if not path.exists():
        return set()
    with path.open("r", encoding="utf-8", newline="") as handle:
        return {_lead_key(row) for row in csv.DictReader(handle)}


def _lead_key(row: dict[str, Any]) -> tuple[str, str]:
    return (str(row.get("Business Name") or "").strip().casefold(), str(row.get("Website") or "").strip().rstrip("/").casefold())


def _first_email_output(sales: dict[str, Any]) -> tuple[str, str, str]:
    emails = sales.get("emails") or []
    descriptions = sales.get("payment_page_descriptions") or []
    first_email = emails[0] if emails else {}
    first_description = descriptions[0] if descriptions else {}
    return (
        str(first_email.get("subject", "")),
        str(first_email.get("body", "")),
        str(first_description.get("description", "")),
    )


def _text_models(settings: Settings) -> list[str]:
    models: list[str] = []
    for model in [settings.gemini_text_model, *settings.gemini_fallback_models]:
        if model and model not in models:
            models.append(model)
    return models


def _generate_text_with_fallback(gemini: GeminiClient, models: list[str], prompt: str, *, temperature: float) -> str:
    last_error: RuntimeError | None = None
    for model in models:
        try:
            print(f"Using Gemini model: {model}")
            return gemini.generate_text(model, prompt, temperature=temperature)
        except RuntimeError as exc:
            last_error = exc
            if not _is_quota_error(str(exc)):
                raise
            print(f"Quota exhausted for {model}; trying fallback model.")
    if last_error:
        raise last_error
    raise RuntimeError("No Gemini text models configured.")


def _generate_json_with_fallback(gemini: GeminiClient, models: list[str], prompt: str, *, temperature: float) -> dict[str, Any]:
    last_error: RuntimeError | None = None
    for model in models:
        try:
            print(f"Using Gemini model: {model}")
            return gemini.generate_json(model, prompt, temperature=temperature)
        except RuntimeError as exc:
            last_error = exc
            if not _is_quota_error(str(exc)):
                raise
            print(f"Quota exhausted for {model}; trying fallback model.")
    if last_error:
        raise last_error
    raise RuntimeError("No Gemini text models configured.")


def _is_quota_error(message: str) -> bool:
    return "429" in message or "RESOURCE_EXHAUSTED" in message or "quota" in message.lower()

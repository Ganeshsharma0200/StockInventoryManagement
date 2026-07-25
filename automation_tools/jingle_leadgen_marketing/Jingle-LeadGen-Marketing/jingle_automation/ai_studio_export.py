from __future__ import annotations

import csv
from pathlib import Path
from typing import Any

from .ai_studio_prompts import (
    prompt_1_business_description,
    prompt_2_full_jingle,
    prompt_2_jingle_options,
    prompt_3_sales_email,
)
from .storage import safe_filename, today_stamp


def export_ai_studio_prompts(
    *,
    input_csv: Path,
    output_dir: Path,
    limit: int,
    start_at: int = 1,
) -> list[Path]:
    if not input_csv.exists():
        raise RuntimeError(f"Lead CSV not found: {input_csv}")

    leads = _read_leads(input_csv)
    selected = leads[max(0, start_at - 1) : max(0, start_at - 1) + limit]
    created: list[Path] = []
    output_dir.mkdir(parents=True, exist_ok=True)

    for lead in selected:
        business_name = (lead.get("Business Name") or "").strip()
        website = (lead.get("Website") or "").strip()
        emails = (lead.get("Emails") or "").strip()
        if not business_name or not website or not emails or emails == "Not Found":
            continue

        folder = output_dir / safe_filename(f"{business_name}_{today_stamp()}", "lead")
        folder.mkdir(parents=True, exist_ok=True)

        files = {
            "01_prompt_business_description.txt": prompt_1_business_description(website),
            "02_prompt_jingle_options.txt": prompt_2_jingle_options(website),
            "03_reply_choose_option_1.txt": prompt_2_full_jingle("Option 1"),
            "04_reply_choose_option_2.txt": prompt_2_full_jingle("Option 2"),
            "05_reply_choose_option_3.txt": prompt_2_full_jingle("Option 3"),
            "06_prompt_sales_email_template.txt": prompt_3_sales_email(),
            "lead_info.txt": _lead_info(lead),
        }
        for filename, text in files.items():
            path = folder / filename
            path.write_text(text + "\n", encoding="utf-8")
            created.append(path)

    return created


def _read_leads(path: Path) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))


def _lead_info(lead: dict[str, Any]) -> str:
    return "\n".join(
        [
            f"Business Name: {lead.get('Business Name', '')}",
            f"Website: {lead.get('Website', '')}",
            f"Emails: {lead.get('Emails', '')}",
            "",
            "AI Studio URL:",
            "https://aistudio.google.com/prompts/new_chat",
            "",
            "Workflow:",
            "1. Paste 01_prompt_business_description.txt into AI Studio.",
            "2. Copy the business description result.",
            "3. Paste that description into 02_prompt_jingle_options.txt where the placeholder appears.",
            "4. Paste Prompt 2 into AI Studio and choose Option 1, 2, or 3.",
            "5. Paste the matching 03/04/05 reply file to get the full jingle.",
            "6. Paste business description and final lyrics into 06_prompt_sales_email_template.txt.",
            "7. Paste Prompt 3 into AI Studio for email and payment page copy.",
        ]
    )

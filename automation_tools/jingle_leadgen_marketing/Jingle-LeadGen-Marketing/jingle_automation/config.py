from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv


@dataclass(frozen=True)
class Settings:
    google_places_api_key: str
    gemini_api_key: str
    gemini_text_model: str
    gemini_fallback_models: list[str]
    payment_url: str
    default_country: str
    default_city: str
    default_lead_source: str
    output_dir: Path
    google_sheet_id: str
    google_sheet_tab: str
    google_service_account_file: str

    @classmethod
    def from_env(cls) -> "Settings":
        load_dotenv()
        return cls(
            google_places_api_key=os.getenv("GOOGLE_PLACES_API_KEY", "").strip(),
            gemini_api_key=os.getenv("GEMINI_API_KEY", "").strip(),
            gemini_text_model=os.getenv("GEMINI_TEXT_MODEL", "gemini-2.5-flash").strip(),
            gemini_fallback_models=_csv_env("GEMINI_FALLBACK_MODELS", "gemini-2.5-flash-lite,gemini-2.0-flash-lite"),
            payment_url=os.getenv("PAYMENT_URL", "").strip(),
            default_country=os.getenv("DEFAULT_COUNTRY", "USA").strip(),
            default_city=os.getenv("DEFAULT_CITY", "Dallas").strip(),
            default_lead_source=os.getenv("DEFAULT_LEAD_SOURCE", "overpass").strip().lower(),
            output_dir=Path(os.getenv("OUTPUT_DIR", "output")),
            google_sheet_id=os.getenv("GOOGLE_SHEET_ID", "").strip(),
            google_sheet_tab=os.getenv("GOOGLE_SHEET_TAB", "Leads").strip(),
            google_service_account_file=os.getenv("GOOGLE_SERVICE_ACCOUNT_FILE", "").strip(),
        )

    def ensure_output_dirs(self) -> None:
        for path in [
            self.output_dir,
            self.output_dir / "raw",
        ]:
            path.mkdir(parents=True, exist_ok=True)


def _csv_env(name: str, default: str) -> list[str]:
    value = os.getenv(name, default)
    return [item.strip() for item in value.split(",") if item.strip()]

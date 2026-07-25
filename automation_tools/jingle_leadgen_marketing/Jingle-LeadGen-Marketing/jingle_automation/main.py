from __future__ import annotations

import argparse
import time
from pathlib import Path

from .ai_studio_desktop import paste_prompt_to_ai_studio
from .ai_studio_export import export_ai_studio_prompts
from .assets_pipeline import generate_assets_from_leads
from .config import Settings
from .contact_cleaner import gemini_validate_emails
from .email_finder import find_public_emails
from .gemini_client import GeminiClient
from .lead_sources import collect_businesses
from .lead_storage import LeadRecord, LeadStore
from .storage import (
    select_next_niche,
    select_random_row,
    today_stamp,
)


def collect_leads(args: argparse.Namespace) -> None:
    settings = Settings.from_env()
    settings.ensure_output_dirs()

    market = _resolve_market(args, settings)
    country = market["country"]
    city = market["city"]
    state_or_region = market.get("state_or_region", "")
    region_code = market["region_code"]
    niche_row = {"category": "Manual", "niche": args.niche}
    if args.random_niche:
        niche_row = select_random_row(Path("data/niches.csv"))
    elif not args.niche:
        niche_row = select_next_niche(Path("data/niches.csv"), settings.output_dir / "state.json")
    niche = niche_row["niche"]

    location = _format_location(city, country, state_or_region)
    query = args.query or f"{niche} in {location}"
    source = args.source or settings.default_lead_source or "overpass"
    print(f"Collecting leads: {query}")
    print(f"Source mode: {source}")
    businesses = collect_businesses(
        source=source,
        niche=niche,
        city=city,
        country=_format_country(country, state_or_region),
        region_code=region_code,
        limit=args.limit,
        query=args.query or "",
        google_places_api_key=settings.google_places_api_key,
    )
    print(f"Found {len(businesses)} businesses with websites")

    store = LeadStore(settings.output_dir, settings=settings)
    gemini: GeminiClient | None = None
    if args.use_gemini_cleaning:
        gemini = GeminiClient(settings.gemini_api_key)

    added = 0
    skipped_duplicates = 0
    skipped_no_email = 0
    skipped_failed = 0
    market = location
    for index, business in enumerate(businesses, start=1):
        business_name = business.business_name or f"Business {index}"
        website = business.website
        print(f"[{index}/{len(businesses)}] {business_name}")

        if not website:
            continue
        if store.is_duplicate(business_name, website):
            skipped_duplicates += 1
            continue

        emails: list[str] = []
        status = "Website Failed"
        if not args.skip_email_finder:
            email_result = find_public_emails(website)
            if email_result.pages_checked:
                emails = email_result.emails
                if gemini and emails:
                    try:
                        emails = gemini_validate_emails(
                            gemini=gemini,
                            model=settings.gemini_text_model,
                            business_name=business_name,
                            website=website,
                            raw_text=email_result.raw_text,
                            raw_emails=emails,
                        )
                    except Exception as exc:
                        print(f"Gemini cleaning skipped for {business_name}: {exc}")
                status = "Completed" if emails else "No Email Found"
            else:
                skipped_failed += 1
                print(f"Skipped: website failed for {business_name}")
                continue
        else:
            status = "Email Scan Skipped"

        if not emails:
            skipped_no_email += 1
            print(f"Skipped: no email found for {business_name}")
            continue

        record = LeadRecord(
            business_name=business_name,
            website=website,
            emails=emails,
            niche=niche,
            market=market,
            source=business.source,
            status=status,
            date_added=today_stamp(),
        )
        if store.append(record):
            added += 1
        if args.delay_seconds:
            time.sleep(args.delay_seconds)

    print(
        "Lead collection done. "
        f"Added {added}. "
        f"Skipped duplicates {skipped_duplicates}. "
        f"Skipped no email {skipped_no_email}. "
        f"Skipped website failed {skipped_failed}."
    )
    print(f"Main CSV: {settings.output_dir / 'leads.csv'}")
    print(f"Excel: {settings.output_dir / 'leads.xlsx'}")


def generate_assets(args: argparse.Namespace) -> None:
    settings = Settings.from_env()
    settings.ensure_output_dirs()
    added, skipped = generate_assets_from_leads(
        settings=settings,
        input_csv=Path(args.input),
        output_csv=Path(args.output),
        limit=args.limit,
        start_at=args.start_at,
        delay_seconds=args.delay_seconds,
    )
    print(f"Asset generation done. Added {added}. Skipped {skipped}.")
    print(f"Assets CSV: {args.output}")


def export_ai_studio(args: argparse.Namespace) -> None:
    created = export_ai_studio_prompts(
        input_csv=Path(args.input),
        output_dir=Path(args.output_dir),
        limit=args.limit,
        start_at=args.start_at,
    )
    print(f"Exported {len(created)} prompt files.")
    print(f"Prompt folder: {args.output_dir}")


def paste_ai_studio(args: argparse.Namespace) -> None:
    paste_prompt_to_ai_studio(
        Path(args.prompt_file),
        open_page=not args.no_open,
        submit=args.submit,
        submit_mode=args.submit_mode,
        wait_seconds=args.wait_seconds,
        click_x=args.click_x,
        click_y=args.click_y,
        run_click_x=args.run_click_x,
        run_click_y=args.run_click_y,
    )
    print("Prompt pasted into AI Studio.")


def _resolve_market(args: argparse.Namespace, settings: Settings) -> dict[str, str]:
    if getattr(args, "random_market", False):
        market = select_random_row(Path(args.market_file))
        return {
            "country": args.country or market.get("country") or settings.default_country,
            "state_or_region": market.get("state_or_region", ""),
            "city": args.city or market.get("city") or settings.default_city,
            "region_code": args.region_code or market.get("region_code") or "",
        }
    if getattr(args, "auto_market", False):
        market = select_next_niche(Path(args.market_file), settings.output_dir / "market_state.json")
        return {
            "country": args.country or market.get("country") or settings.default_country,
            "state_or_region": market.get("state_or_region", ""),
            "city": args.city or market.get("city") or settings.default_city,
            "region_code": args.region_code or market.get("region_code") or "",
        }
    return {
        "country": args.country or settings.default_country,
        "state_or_region": "",
        "city": args.city or settings.default_city,
        "region_code": args.region_code or "",
    }


def _format_location(city: str, country: str, state_or_region: str = "") -> str:
    parts = [city]
    if state_or_region:
        parts.append(state_or_region)
    parts.append(country)
    return ", ".join(part for part in parts if part)


def _format_country(country: str, state_or_region: str = "") -> str:
    return f"{state_or_region}, {country}" if state_or_region else country


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Lead collection and jingle prompt automation.")
    subparsers = parser.add_subparsers(dest="command", required=True)

    collect = subparsers.add_parser("collect-leads", help="Collect business names, websites, and official-site emails.")
    collect.add_argument("--niche", help="Override automatic daily niche rotation.")
    collect.add_argument("--country", help="Country for Places search.")
    collect.add_argument("--city", help="City for Places search.")
    collect.add_argument("--query", help="Full custom Places text query.")
    collect.add_argument("--region-code", help="Optional Places API region code, e.g. US, CA, GB, AU.")
    collect.add_argument("--source", choices=["auto", "google", "overpass"], help="Business source. Default comes from DEFAULT_LEAD_SOURCE, usually free overpass.")
    collect.add_argument("--random-niche", action="store_true", help="Pick a random niche from data/niches.csv.")
    collect.add_argument("--auto-market", action="store_true", help="Rotate country/city from data/markets.csv.")
    collect.add_argument("--random-market", action="store_true", help="Pick a random country/city from data/markets.csv.")
    collect.add_argument("--market-file", default="data/markets.csv", help="CSV with country,city,region_code columns.")
    collect.add_argument("--limit", type=int, default=50, help="Max businesses to collect.")
    collect.add_argument("--skip-email-finder", action="store_true", help="Only collect Places website data; do not scan websites for emails.")
    collect.add_argument("--use-gemini-cleaning", action="store_true", help="Use Gemini only to clean/validate regex-found emails. It cannot add guessed emails.")
    collect.add_argument("--delay-seconds", type=float, default=1.0, help="Delay between websites.")
    collect.set_defaults(func=collect_leads)

    assets = subparsers.add_parser("generate-assets", help="Generate business descriptions, jingle lyrics, and sales emails from saved leads.")
    assets.add_argument("--input", default="output/leads.csv", help="Lead CSV with Business Name, Website, Emails.")
    assets.add_argument("--output", default="output/jingle_assets.csv", help="Output CSV for generated assets.")
    assets.add_argument("--limit", type=int, default=3, help="Max leads to process.")
    assets.add_argument("--start-at", type=int, default=1, help="1-based row number in leads CSV to start from.")
    assets.add_argument("--delay-seconds", type=float, default=1.0, help="Delay between Gemini requests per lead.")
    assets.set_defaults(func=generate_assets)

    ai_studio = subparsers.add_parser("export-ai-studio-prompts", help="Export exact AI Studio prompt files from saved leads.")
    ai_studio.add_argument("--input", default="output/leads.csv", help="Lead CSV with Business Name, Website, Emails.")
    ai_studio.add_argument("--output-dir", default="output/ai_studio_prompts", help="Folder for prompt files.")
    ai_studio.add_argument("--limit", type=int, default=1, help="Number of leads to export.")
    ai_studio.add_argument("--start-at", type=int, default=1, help="1-based row number in leads CSV to start from.")
    ai_studio.set_defaults(func=export_ai_studio)

    paste = subparsers.add_parser("paste-ai-studio", help="Paste a prompt file into Google AI Studio using desktop automation.")
    paste.add_argument("--prompt-file", required=True, help="Path to prompt text file.")
    paste.add_argument("--submit", action="store_true", help="Submit after paste.")
    paste.add_argument("--submit-mode", choices=["ctrl-enter", "click", "both"], default="both", help="How to submit after paste.")
    paste.add_argument("--no-open", action="store_true", help="Do not open AI Studio; paste into the current active window.")
    paste.add_argument("--wait-seconds", type=float, default=8.0, help="Seconds to wait after opening AI Studio.")
    paste.add_argument("--click-x", type=int, help="Optional exact prompt-box X coordinate.")
    paste.add_argument("--click-y", type=int, help="Optional exact prompt-box Y coordinate.")
    paste.add_argument("--run-click-x", type=int, help="Optional exact Run button X coordinate.")
    paste.add_argument("--run-click-y", type=int, help="Optional exact Run button Y coordinate.")
    paste.set_defaults(func=paste_ai_studio)

    return parser


def main() -> None:
    parser = build_parser()
    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()

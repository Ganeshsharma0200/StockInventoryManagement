from __future__ import annotations

import csv
from dataclasses import dataclass
from pathlib import Path
from typing import Any
from urllib.parse import urlparse, urlunparse


MAIN_HEADERS = ["Business Name", "Website", "Emails"]
HELPER_HEADERS = ["Niche", "Country/City", "Source", "Status", "Date Added"]


@dataclass
class LeadRecord:
    business_name: str
    website: str
    emails: list[str]
    niche: str
    market: str
    source: str
    status: str
    date_added: str

    @property
    def emails_cell(self) -> str:
        return ", ".join(self.emails) if self.emails else "Not Found"

    def main_row(self) -> list[str]:
        return [self.business_name, self.website, self.emails_cell]

    def helper_row(self) -> list[str]:
        return [self.niche, self.market, self.source, self.status, self.date_added]


class LeadStore:
    def __init__(
        self,
        output_dir: Path,
        *,
        settings: Any | None = None,
        sheet_tab: str = "Leads",
        helper_tab: str = "Lead Helper Log",
    ) -> None:
        self.output_dir = output_dir
        self.settings = settings
        self.sheet_tab = sheet_tab
        self.helper_tab = helper_tab
        self.main_csv = output_dir / "leads.csv"
        self.helper_csv = output_dir / "lead_helper_log.csv"
        self.xlsx_path = output_dir / "leads.xlsx"
        self._seen_websites: set[str] = set()
        self._seen_pairs: set[tuple[str, str]] = set()
        self._load_existing_local()
        self._load_existing_google_sheet()

    def is_duplicate(self, business_name: str, website: str) -> bool:
        website_key = normalize_website(website)
        pair_key = (business_name.strip().casefold(), website_key)
        return website_key in self._seen_websites or pair_key in self._seen_pairs

    def append(self, record: LeadRecord) -> bool:
        if self.is_duplicate(record.business_name, record.website):
            return False

        self.output_dir.mkdir(parents=True, exist_ok=True)
        _append_csv(self.main_csv, MAIN_HEADERS, record.main_row())
        _append_csv(self.helper_csv, MAIN_HEADERS + HELPER_HEADERS, record.main_row() + record.helper_row())
        try:
            self._append_xlsx(record)
        except PermissionError:
            print(f"Warning: could not update {self.xlsx_path}. Close the Excel file and rerun to update it.")
        self._append_google_sheet(record)

        website_key = normalize_website(record.website)
        self._seen_websites.add(website_key)
        self._seen_pairs.add((record.business_name.strip().casefold(), website_key))
        return True

    def _load_existing_local(self) -> None:
        if not self.main_csv.exists():
            return
        with self.main_csv.open("r", encoding="utf-8", newline="") as handle:
            reader = csv.DictReader(handle)
            for row in reader:
                name = (row.get("Business Name") or "").strip()
                website = (row.get("Website") or "").strip()
                if website:
                    website_key = normalize_website(website)
                    self._seen_websites.add(website_key)
                    self._seen_pairs.add((name.casefold(), website_key))

    def _load_existing_google_sheet(self) -> None:
        worksheet = self._google_worksheet(create=False)
        if worksheet is None:
            return
        try:
            for row in worksheet.get_all_records():
                name = str(row.get("Business Name") or "").strip()
                website = str(row.get("Website") or "").strip()
                if website:
                    website_key = normalize_website(website)
                    self._seen_websites.add(website_key)
                    self._seen_pairs.add((name.casefold(), website_key))
        except Exception:
            return

    def _append_xlsx(self, record: LeadRecord) -> None:
        from openpyxl import Workbook, load_workbook

        if self.xlsx_path.exists():
            workbook = load_workbook(self.xlsx_path)
            leads_sheet = workbook["Leads"] if "Leads" in workbook.sheetnames else workbook.active
        else:
            workbook = Workbook()
            leads_sheet = workbook.active
            leads_sheet.title = "Leads"
            leads_sheet.append(MAIN_HEADERS)
            helper_sheet = workbook.create_sheet("Helper Log")
            helper_sheet.sheet_state = "hidden"
            helper_sheet.append(MAIN_HEADERS + HELPER_HEADERS)

        if "Helper Log" not in workbook.sheetnames:
            helper_sheet = workbook.create_sheet("Helper Log")
            helper_sheet.sheet_state = "hidden"
            helper_sheet.append(MAIN_HEADERS + HELPER_HEADERS)
        else:
            helper_sheet = workbook["Helper Log"]
            helper_sheet.sheet_state = "hidden"

        if leads_sheet.max_row == 0 or [cell.value for cell in leads_sheet[1]][:3] != MAIN_HEADERS:
            leads_sheet.append(MAIN_HEADERS)

        leads_sheet.append(record.main_row())
        helper_sheet.append(record.main_row() + record.helper_row())
        for column, width in {"A": 34, "B": 48, "C": 54}.items():
            leads_sheet.column_dimensions[column].width = width
        workbook.save(self.xlsx_path)

    def _append_google_sheet(self, record: LeadRecord) -> None:
        leads = self._google_worksheet(create=True, title=self.sheet_tab, headers=MAIN_HEADERS)
        if leads is None:
            return
        helper = self._google_worksheet(create=True, title=self.helper_tab, headers=MAIN_HEADERS + HELPER_HEADERS)
        leads.append_row(record.main_row(), value_input_option="USER_ENTERED")
        if helper is not None:
            helper.append_row(record.main_row() + record.helper_row(), value_input_option="USER_ENTERED")

    def _google_worksheet(
        self,
        *,
        create: bool = False,
        title: str | None = None,
        headers: list[str] | None = None,
    ) -> Any | None:
        if not self.settings:
            return None
        if not getattr(self.settings, "google_sheet_id", "") or not getattr(self.settings, "google_service_account_file", ""):
            return None

        import gspread

        worksheet_title = title or self.sheet_tab
        client = gspread.service_account(filename=self.settings.google_service_account_file)
        spreadsheet = client.open_by_key(self.settings.google_sheet_id)
        try:
            worksheet = spreadsheet.worksheet(worksheet_title)
        except gspread.WorksheetNotFound:
            if not create:
                return None
            worksheet = spreadsheet.add_worksheet(title=worksheet_title, rows=1000, cols=len(headers or MAIN_HEADERS))
            worksheet.append_row(headers or MAIN_HEADERS)

        if create and headers and not worksheet.row_values(1):
            worksheet.append_row(headers)
        return worksheet


def normalize_website(url: str) -> str:
    value = (url or "").strip()
    if not value:
        return ""
    parsed = urlparse(value if "://" in value else f"https://{value}")
    host = (parsed.netloc or parsed.path).lower()
    host = host[4:] if host.startswith("www.") else host
    path = parsed.path.rstrip("/")
    if parsed.netloc:
        return urlunparse(("", host, path, "", "", ""))
    return host.rstrip("/")


def _append_csv(path: Path, headers: list[str], row: list[str]) -> None:
    exists = path.exists()
    with path.open("a", encoding="utf-8", newline="") as handle:
        writer = csv.writer(handle)
        if not exists:
            writer.writerow(headers)
        writer.writerow(row)

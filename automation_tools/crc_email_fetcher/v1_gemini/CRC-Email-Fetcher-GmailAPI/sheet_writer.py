import gspread
from google.oauth2.service_account import Credentials

# ------------------ Google Sheets Setup ------------------
SCOPES = [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/drive"
]

def get_sheet(sheet_id: str, credentials_file: str = "credentials.json"):
    creds = Credentials.from_service_account_file(credentials_file, scopes=SCOPES)
    client = gspread.authorize(creds)
    return client.open_by_key(sheet_id).sheet1

def append_row(sheet, row_data: list):
    sheet.append_row(row_data)

if __name__ == "__main__":
    SHEET_ID = "1cSSO9JO1xnkieoaPk01IRKgqeIJPHRZyheJegF2dVFc"  # <-- apni sheet ka ID daalo
    sheet = get_sheet(SHEET_ID)

    # Test row insert
    append_row(sheet, ["Test Subject", "test@example.com", "2025-09-15", "http://example.com"])
    print("✅ Row appended successfully!")

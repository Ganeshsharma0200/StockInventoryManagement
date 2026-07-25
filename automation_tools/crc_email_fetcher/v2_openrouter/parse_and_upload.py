import imaplib
import email
import json
import os
from datetime import datetime
from bs4 import BeautifulSoup
import gspread
from google.oauth2.service_account import Credentials

# ------------------ Load Config ------------------
with open("config.json", "r") as f:
    CONFIG = json.load(f)

IMAP_HOST = CONFIG["imap_host"]
IMAP_PORT = CONFIG["imap_port"]
EMAIL_USER = CONFIG["email"]
EMAIL_PASS = CONFIG["password"]
MAILBOX = CONFIG["mailbox"]
CRC_DOMAIN = CONFIG["crc_sender_domain"]
SHEET_ID = CONFIG["sheet_id"]   # ✅ ab config.json se sheet_id lenge

# ------------------ Load/Init State ------------------
STATE_FILE = "state.json"
if not os.path.exists(STATE_FILE):
    with open(STATE_FILE, "w") as f:
        json.dump({"last_uid": None}, f)

with open(STATE_FILE, "r") as f:
    STATE = json.load(f)
LAST_UID = STATE.get("last_uid")

# ------------------ Google Sheets Setup ------------------
SCOPES = [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/drive"
]

creds = Credentials.from_service_account_file("credentials.json", scopes=SCOPES)
client = gspread.authorize(creds)

# ✅ ab spreadsheet ko sheet_id se kholenge
SHEET = client.open_by_key(SHEET_ID).sheet1

# ------------------ Helper Functions ------------------
def save_state(uid):
    with open(STATE_FILE, "w") as f:
        json.dump({"last_uid": uid}, f)

def parse_email(msg):
    subject = msg["subject"]
    from_ = msg["from"]
    date_ = msg["date"]

    # HTML Body
    body = ""
    if msg.is_multipart():
        for part in msg.walk():
            if part.get_content_type() == "text/html":
                body = part.get_payload(decode=True).decode(errors="ignore")
                break
    else:
        if msg.get_content_type() == "text/html":
            body = msg.get_payload(decode=True).decode(errors="ignore")

    # Extract link
    link = None
    if body:
        soup = BeautifulSoup(body, "html.parser")
        a_tag = soup.find("a", href=True)
        if a_tag:
            link = a_tag["href"]

    return subject, from_, date_, link

# ------------------ Main Logic ------------------
def fetch_and_save():
    mail = imaplib.IMAP4_SSL(IMAP_HOST, IMAP_PORT)
    mail.login(EMAIL_USER, EMAIL_PASS)
    mail.select(MAILBOX)

    # ✅ Fix search filter (no "@" before domain)
    criteria = f'(FROM "{CRC_DOMAIN}")'
    if LAST_UID:
        criteria = f'(UID {int(LAST_UID)+1}:*)'

    result, data = mail.uid("search", None, criteria)
    if result != "OK":
        print("No messages found!")
        return

    uids = data[0].split()
    if not uids:
        print("No new messages.")
        return

    print(f"Found {len(uids)} new messages")

    latest_uid = LAST_UID
    for uid in uids:
        res, msg_data = mail.uid("fetch", uid, "(RFC822)")
        if res != "OK":
            continue

        raw_email = msg_data[0][1]
        msg = email.message_from_bytes(raw_email)

        subject, from_, date_, link = parse_email(msg)

        # Insert into sheet
        SHEET.append_row([subject, from_, date_, link or ""])

        latest_uid = uid

    # Save last UID
    if latest_uid:
        save_state(latest_uid.decode())

    mail.logout()

if __name__ == "__main__":
    fetch_and_save()

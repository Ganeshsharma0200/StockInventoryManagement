# import imaplib
# import email
# from bs4 import BeautifulSoup
# from datetime import datetime
# import json
# import logging
# import os
# from sheet_writer import get_sheet, append_row

# # ---------------- Load Config ----------------
# with open("config.json", "r") as f:
#     CONFIG = json.load(f)

# IMAP_HOST = CONFIG["imap_host"]
# IMAP_PORT = CONFIG["imap_port"]
# EMAIL_USER = CONFIG["email"]
# EMAIL_PASS = CONFIG["password"]
# MAILBOX = CONFIG["mailbox"]
# CRC_DOMAIN = CONFIG["crc_sender_domain"]
# SHEET_ID = CONFIG["sheet_id"]

# # ---------------- Logger ----------------
# logging.basicConfig(filename=CONFIG["log_file"], level=logging.INFO)

# # ---------------- Google Sheet Init ----------------
# sheet = get_sheet(SHEET_ID)

# # ---------------- State (UID tracking) ----------------
# STATE_FILE = "state.json"
# if not os.path.exists(STATE_FILE):
#     with open(STATE_FILE, "w") as f:
#         json.dump({"last_uid": None}, f)

# with open(STATE_FILE, "r") as f:
#     STATE = json.load(f)
# LAST_UID = STATE.get("last_uid")

# def save_state(uid):
#     with open(STATE_FILE, "w") as f:
#         json.dump({"last_uid": uid}, f)

# # ---------------- Parse Email ----------------
# def parse_email(msg):
#     subject = msg["subject"]
#     sender = msg["from"]
#     date = msg["date"]

#     # Date clean
#     try:
#         date_parsed = email.utils.parsedate_to_datetime(date)
#         date_str = date_parsed.strftime("%Y-%m-%d %H:%M")
#     except:
#         date_str = date

#     # Extract body
#     body = ""
#     if msg.is_multipart():
#         for part in msg.walk():
#             if part.get_content_type() == "text/html":
#                 body = part.get_payload(decode=True).decode(errors="ignore")
#                 break
#     else:
#         if msg.get_content_type() == "text/html":
#             body = msg.get_payload(decode=True).decode(errors="ignore")

#     # Clean HTML
#     soup = BeautifulSoup(body, "html.parser")
#     text = soup.get_text(" ", strip=True)

#     # Extract first link
#     links = [a["href"] for a in soup.find_all("a", href=True)]
#     reg_link = links[0] if links else "N/A"

#     # Short preview
#     preview = text[:200] + "..." if len(text) > 200 else text

#     return [date_str, sender, subject, reg_link, preview]

# # ---------------- Fetch Emails ----------------
# def fetch_emails():
#     mail = imaplib.IMAP4_SSL(IMAP_HOST, IMAP_PORT)
#     mail.login(EMAIL_USER, EMAIL_PASS)
#     mail.select(MAILBOX)

#     # Filter: CRC mails
#     search_criteria = f'(FROM "*{CRC_DOMAIN}")'
#     if LAST_UID:
#         search_criteria = f'(UID {int(LAST_UID)+1}:*)'

#     status, messages = mail.uid("search", None, search_criteria)
#     if status != "OK":
#         print("❌ No messages found")
#         return

#     email_uids = messages[0].split()
#     if not email_uids:
#         print("ℹ️ No new CRC mails")
#         return

#     print(f"📧 Found {len(email_uids)} new mails")

#     latest_uid = LAST_UID
#     for uid in email_uids:
#         _, msg_data = mail.uid("fetch", uid, "(RFC822)")
#         if not msg_data or not msg_data[0]:
#             continue

#         raw_msg = msg_data[0][1]
#         msg = email.message_from_bytes(raw_msg)

#         row = parse_email(msg)

#         # Insert into Google Sheet
#         append_row(sheet, row)

#         latest_uid = uid.decode()

#     if latest_uid:
#         save_state(latest_uid)

#     mail.logout()

# if __name__ == "__main__":
#     fetch_emails()


import imaplib
import email
from bs4 import BeautifulSoup
import json
import logging
import os

from sheet_writer import get_sheet, append_row
from gemini_helper import analyze_email  # Gemini ko call karega

# ---------------- Load Config ----------------
with open("config.json", "r") as f:
    CONFIG = json.load(f)

IMAP_HOST = CONFIG["imap_host"]
IMAP_PORT = CONFIG["imap_port"]
EMAIL_USER = CONFIG["email"]
EMAIL_PASS = CONFIG["password"]
MAILBOX = CONFIG["mailbox"]
SHEET_ID = CONFIG["sheet_id"]

CRC_EMAIL = "crc@rkgit.edu.in"   # ⚡ fix: sirf is address ke mails chahiye

# ---------------- Logger ----------------
logging.basicConfig(filename=CONFIG["log_file"], level=logging.INFO)

# ---------------- State (UID tracking) ----------------
STATE_FILE = "state.json"
if not os.path.exists(STATE_FILE):
    with open(STATE_FILE, "w") as f:
        json.dump({"last_uid": None}, f)

with open(STATE_FILE, "r") as f:
    STATE = json.load(f)
LAST_UID = STATE.get("last_uid")


def save_state(uid):
    with open(STATE_FILE, "w") as f:
        json.dump({"last_uid": uid}, f)


# ---------------- Parse Email ----------------
def get_email_body(msg):
    """Email body extract karega (HTML > text)."""
    body = ""
    if msg.is_multipart():
        for part in msg.walk():
            if part.get_content_type() == "text/html":
                body = part.get_payload(decode=True).decode(errors="ignore")
                break
    else:
        if msg.get_content_type() == "text/html":
            body = msg.get_payload(decode=True).decode(errors="ignore")

    if not body:
        return "N/A"

    # HTML clean
    soup = BeautifulSoup(body, "html.parser")
    return soup.get_text(" ", strip=True)


# ---------------- Fetch Emails ----------------
def fetch_emails():
    sheet = get_sheet(SHEET_ID)  # Google Sheet access
    mail = imaplib.IMAP4_SSL(IMAP_HOST, IMAP_PORT)
    mail.login(EMAIL_USER, EMAIL_PASS)
    mail.select(MAILBOX)

    # ✅ CRC specific filter
    if LAST_UID:
        # Agar state.json me UID hai to wahin se aage fetch kare
        search_criteria = f'(FROM "{CRC_EMAIL}" UID {int(LAST_UID)+1}:*)'
    else:
        # First time: saare CRC mails le aao
        search_criteria = f'(FROM "{CRC_EMAIL}")'

    status, messages = mail.uid("search", None, search_criteria)
    if status != "OK":
        print("❌ No messages found")
        return

    email_uids = messages[0].split()
    if not email_uids:
        print("ℹ️ No new CRC mails")
        return

    print(f"📧 Found {len(email_uids)} CRC mails")

    latest_uid = LAST_UID
    for uid in email_uids:
        _, msg_data = mail.uid("fetch", uid, "(RFC822)")
        if not msg_data or not msg_data[0]:
            continue

        raw_msg = msg_data[0][1]
        msg = email.message_from_bytes(raw_msg)

        # Extract raw body
        email_text = get_email_body(msg)

        # Gemini ko bhejna
        try:
            result = analyze_email(email_text)  # JSON as dict
            print("== Gemini Response ==")
            print(json.dumps(result, indent=2))

            # Sheet me insert
            row = [
                msg["date"],
                result.get("company_name", "N/A"),
                result.get("role", "N/A"),
                result.get("location", "N/A"),
                result.get("salary", "N/A"),
                result.get("last_date_to_apply", "N/A"),
                result.get("registration_link", "N/A"),
                ", ".join(result.get("skills_required", [])),
                result.get("bond_or_tenure", "N/A"),
                result.get("summary", "N/A"),
            ]
            append_row(sheet, row)

            latest_uid = uid.decode()

        except Exception as e:
            logging.error(f"Gemini processing failed: {e}")
            print(f"❌ Gemini error: {e}")
            continue

    if latest_uid:
        save_state(latest_uid)

    mail.logout()


if __name__ == "__main__":
    fetch_emails()

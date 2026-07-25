import os
import json
import imaplib
import email
import logging
import re
from datetime import datetime
from openrouter_helper import analyze_email

# 🔹 Load config
with open("config.json") as f:
    CONFIG = json.load(f)

IMAP_HOST = CONFIG["imap_host"]
IMAP_PORT = CONFIG["imap_port"]
EMAIL_ADDRESS = CONFIG["email"]
EMAIL_PASSWORD = CONFIG["password"]
MAILBOX = CONFIG.get("mailbox", "INBOX")
CRC_DOMAIN = CONFIG.get("crc_sender_domain", "")
SEARCH_KEYWORDS = CONFIG.get("search_subject_keywords", [])
DOWNLOAD_FOLDER = CONFIG.get("download_folder", "fetched_emails")
LOG_FILE = CONFIG.get("log_file", "fetcher.log")

# 🔹 Setup logging
logging.basicConfig(
    filename=LOG_FILE,
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s"
)

os.makedirs(DOWNLOAD_FOLDER, exist_ok=True)

# 🔹 Connect to Gmail IMAP
try:
    mail = imaplib.IMAP4_SSL(IMAP_HOST, IMAP_PORT)
    mail.login(EMAIL_ADDRESS, EMAIL_PASSWORD)
    mail.select(MAILBOX)
except imaplib.IMAP4.error as e:
    logging.error(f"IMAP login/select failed: {e}")
    raise RuntimeError("Failed to connect to IMAP server")

# 🔹 Build search query
if SEARCH_KEYWORDS:
    # Gmail IMAP uses OR only for two criteria, so chain ORs if needed
    def build_or_query(keywords):
        if len(keywords) == 1:
            return f'(SUBJECT "{keywords[0]}")'
        elif len(keywords) == 2:
            return f'(OR (SUBJECT "{keywords[0]}") (SUBJECT "{keywords[1]}"))'
        else:
            query = f'(OR (SUBJECT "{keywords[0]}") (SUBJECT "{keywords[1]}"))'
            for kw in keywords[2:]:
                query = f'(OR {query} (SUBJECT "{kw}"))'
            return query

    search_query = build_or_query(SEARCH_KEYWORDS)
else:
    search_query = "ALL"

result, data = mail.search(None, search_query)

if result != 'OK':
    logging.error("No emails found.")
    raise RuntimeError("No emails matched the search.")

email_ids = data[0].split()
logging.info(f"Found {len(email_ids)} emails matching criteria.")

# 🔹 Helper function to clean filename
def clean_filename(s):
    return re.sub(r'[\\/*?:"<>|]', "_", s)

# 🔹 Process each email
for eid in email_ids:
    res, msg_data = mail.fetch(eid, "(RFC822)")
    if res != "OK":
        logging.warning(f"Failed to fetch email {eid.decode()}")
        continue

    raw_email = msg_data[0][1]
    msg = email.message_from_bytes(raw_email)

    sender = msg.get("From", "")
    subject = msg.get("Subject", "")
    date = msg.get("Date", "")

    # Only process emails from CRC domain
    if CRC_DOMAIN and CRC_DOMAIN not in sender:
        continue

    # Extract email body
    body = ""
    if msg.is_multipart():
        for part in msg.walk():
            content_type = part.get_content_type()
            content_dispo = str(part.get("Content-Disposition"))
            if content_type == "text/plain" and "attachment" not in content_dispo:
                body = part.get_payload(decode=True).decode(errors="ignore")
                break
    else:
        body = msg.get_payload(decode=True).decode(errors="ignore")

    if not body:
        logging.warning(f"Email '{subject}' has empty body")
        continue

    # 🔹 Analyze email using OpenRouter
    try:
        extracted = analyze_email(body)
        filename = os.path.join(
            DOWNLOAD_FOLDER,
            f"{clean_filename(subject)[:50]}_{eid.decode()}.json"
        )
        with open(filename, "w", encoding="utf-8") as f:
            json.dump(extracted, f, indent=2)
        logging.info(f"Processed email '{subject}' -> {filename}")
    except Exception as e:
        logging.error(f"Failed to analyze email '{subject}': {e}")

mail.logout()
logging.info("Done fetching emails.")

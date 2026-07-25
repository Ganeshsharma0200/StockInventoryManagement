from __future__ import annotations

import re
from dataclasses import dataclass
from html import unescape
from urllib.parse import urljoin, urlparse

import requests
from bs4 import BeautifulSoup


EMAIL_RE = re.compile(r"(?<![A-Za-z0-9._%+-])([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})(?![A-Za-z0-9._%+-])")
PRIORITY_LOCALS = ("info", "hello", "contact", "sales", "marketing", "support", "office", "team")
BAD_LOCAL_PARTS = (
    "noreply",
    "no-reply",
    "donotreply",
    "do-not-reply",
    "example",
    "sample",
    "placeholder",
    "u003e",
    "u003c",
    "mailto",
)
BAD_DOMAINS = ("example.com", "test.com", "domain.com", "email.com", "invalid.com", "localhost", "sentry.io", "schema.org")
BAD_DOMAIN_KEYWORDS = ("sentry", "wixpress", "wix.com")
COMMON_PATHS = (
    "",
    "/contact",
    "/contact-us",
    "/about",
    "/about-us",
    "/team",
    "/support",
    "/privacy",
    "/privacy-policy",
)


@dataclass
class EmailSearchResult:
    emails: list[str]
    pages_checked: list[str]
    raw_text: str = ""


def _normalize_url(url: str) -> str:
    if not url:
        return ""
    parsed = urlparse(url)
    if parsed.scheme:
        return url
    return f"https://{url}"


def _root_domain(hostname: str) -> str:
    parts = hostname.lower().strip(".").split(".")
    if len(parts) <= 2:
        return ".".join(parts)
    if parts[-2] in {"co", "com", "org", "net"} and len(parts[-1]) == 2:
        return ".".join(parts[-3:])
    return ".".join(parts[-2:])


def _clean_html_for_emails(html: str) -> str:
    text = unescape(html)
    replacements = {
        " [at] ": "@",
        " (at) ": "@",
        "[at]": "@",
        "(at)": "@",
        " [dot] ": ".",
        " (dot) ": ".",
        "[dot]": ".",
        "(dot)": ".",
    }
    for old, new in replacements.items():
        text = text.replace(old, new)
    return text


def _extract_emails(html: str) -> set[str]:
    cleaned = _clean_html_for_emails(html)
    found = {match.group(1).strip(".,;:()[]{}<>").lower() for match in EMAIL_RE.finditer(cleaned)}
    return {email for email in found if _is_reasonable_email(email)}


def _extract_visible_text(html: str, max_chars: int = 24000) -> str:
    soup = BeautifulSoup(html, "html.parser")
    for tag in soup(["script", "style", "svg", "noscript"]):
        tag.decompose()
    return " ".join(soup.get_text(" ").split())[:max_chars]


def _is_reasonable_email(email: str) -> bool:
    local, _, domain = email.partition("@")
    if not local or not domain:
        return False
    if any(part in local for part in BAD_LOCAL_PARTS):
        return False
    if any(domain.endswith(bad) for bad in BAD_DOMAINS):
        return False
    if any(keyword in domain for keyword in BAD_DOMAIN_KEYWORDS):
        return False
    if re.fullmatch(r"[a-f0-9]{24,}", local):
        return False
    if any(email.endswith(ext) for ext in (".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg")):
        return False
    return True


def _candidate_urls(base_url: str, first_page_html: str | None = None, max_pages: int = 8) -> list[str]:
    urls: list[str] = []
    for path in COMMON_PATHS:
        urls.append(urljoin(base_url, path))

    if first_page_html:
        soup = BeautifulSoup(first_page_html, "html.parser")
        for link in soup.find_all("a", href=True):
            href = str(link["href"])
            text = " ".join(link.get_text(" ").lower().split())
            haystack = f"{href.lower()} {text}"
            if any(word in haystack for word in ("contact", "about", "support", "team")):
                urls.append(urljoin(base_url, href))

    unique: list[str] = []
    seen: set[str] = set()
    for url in urls:
        parsed = urlparse(url)
        normalized = parsed._replace(fragment="", query="").geturl()
        if normalized not in seen:
            unique.append(normalized)
            seen.add(normalized)
        if len(unique) >= max_pages:
            break
    return unique


def _score_email(email: str, website_root: str) -> tuple[int, str]:
    local, _, domain = email.partition("@")
    score = 0
    if domain.endswith(website_root):
        score += 100
    if local in PRIORITY_LOCALS:
        score += 30
    if any(word in local for word in PRIORITY_LOCALS):
        score += 10
    if local in {"privacy", "legal", "abuse"}:
        score -= 20
    return (-score, email)


def _prefer_business_domain(emails: list[str], website_root: str) -> list[str]:
    same_domain = [email for email in emails if email.partition("@")[2].endswith(website_root)]
    if same_domain:
        return same_domain
    return emails


def find_public_emails(website_url: str, *, max_pages: int = 8, timeout: int = 12) -> EmailSearchResult:
    base_url = _normalize_url(website_url)
    if not base_url:
        return EmailSearchResult([], [])

    parsed = urlparse(base_url)
    website_root = _root_domain(parsed.hostname or "")
    session = requests.Session()
    session.headers.update(
        {
            "User-Agent": "Mozilla/5.0 (compatible; JingleProspectingBot/0.1; +https://example.com/bot)",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        }
    )

    emails: set[str] = set()
    pages_checked: list[str] = []
    text_chunks: list[str] = []
    first_page_html: str | None = None

    try:
        first = session.get(base_url, timeout=timeout, allow_redirects=True)
        if "text/html" in first.headers.get("content-type", ""):
            first_page_html = first.text
            emails.update(_extract_emails(first.text))
            text_chunks.append(_extract_visible_text(first.text))
            pages_checked.append(first.url)
    except requests.RequestException:
        first_page_html = None

    for url in _candidate_urls(base_url, first_page_html, max_pages=max_pages):
        if url in pages_checked:
            continue
        try:
            response = session.get(url, timeout=timeout, allow_redirects=True)
            content_type = response.headers.get("content-type", "")
            if response.status_code >= 400 or "text/html" not in content_type:
                continue
            pages_checked.append(response.url)
            emails.update(_extract_emails(response.text))
            text_chunks.append(_extract_visible_text(response.text))
        except requests.RequestException:
            continue

    sorted_emails = sorted(emails, key=lambda email: _score_email(email, website_root))
    return EmailSearchResult(_prefer_business_domain(sorted_emails, website_root), pages_checked, "\n".join(text_chunks)[:50000])

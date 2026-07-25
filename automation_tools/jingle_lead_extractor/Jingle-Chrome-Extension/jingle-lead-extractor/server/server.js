const express = require("express");
const cors = require("cors");
const dns = require("dns").promises;
const net = require("net");

const app = express();
const PORT = process.env.PORT || 8787;
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const CONTACT_PATHS = ["", "/contact", "/contact-us", "/about", "/about-us", "/support", "/team", "/privacy", "/privacy-policy"];
const FAKE_EMAIL_BLACKLIST = new Set([
  "example@example.com",
  "test@test.com",
  "admin@example.com",
  "email@example.com",
  "name@example.com",
  "yourname@example.com",
  "user@example.com",
  "info@example.com",
  "name@domain.com"
]);
const PLACEHOLDER_DOMAINS = new Set(["example.com", "example.org", "example.net", "domain.com", "yourdomain.com", "test.com", "localhost"]);
const BAD_PREFIXES = new Set(["noreply", "no-reply", "donotreply", "do-not-reply", "privacy", "legal", "abuse", "webmaster", "postmaster"]);
const GOOD_PREFIXES = new Set(["sales", "marketing", "hello", "info", "contact", "office", "support", "bookings", "booking", "catering", "service", "admin"]);
const FILE_EXTENSIONS = [".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".css", ".js"];

app.use(cors({ origin: true }));
app.use(express.json({ limit: "100kb" }));

app.get("/health", (req, res) => {
  res.json({
    ok: true,
    name: "Jingle Lead Extractor Helper",
    version: "0.1.0"
  });
});

app.post("/extract-emails", async (req, res) => {
  const { businessName = "", website = "" } = req.body || {};

  try {
    const normalizedWebsite = normalizeWebsite(website);
    if (!normalizedWebsite) throw new Error("Invalid website.");

    const result = await extractEmailsFromWebsite(normalizedWebsite, {
      delayMs: 1000,
      maxPages: 8,
      timeoutMs: 12000
    });

    res.json({
      businessName,
      website: normalizedWebsite,
      emails: result.emails,
      primaryEmail: result.emails[0] || "",
      status: result.status,
      pagesChecked: result.pagesChecked,
      errors: result.errors
    });
  } catch (error) {
    res.status(400).json({
      businessName,
      website,
      emails: [],
      primaryEmail: "",
      status: "Website Failed",
      pagesChecked: [],
      errors: [error.message || "Website failed"]
    });
  }
});

app.listen(PORT, "127.0.0.1", () => {
  console.log(`Jingle Lead Extractor Helper running at http://localhost:${PORT}`);
});

async function extractEmailsFromWebsite(website, options) {
  const urls = buildContactUrls(website).slice(0, options.maxPages);
  const rawEmails = [];
  const pagesChecked = [];
  const errors = [];

  for (let index = 0; index < urls.length; index += 1) {
    const url = urls[index];
    const page = await fetchPageText(url, options.timeoutMs);

    if (page.ok) {
      pagesChecked.push(page.url);
      rawEmails.push(...extractEmailsFromText(page.text));
    } else {
      errors.push(`${url}: ${page.error}`);
    }

    if (index < urls.length - 1) {
      await delay(options.delayMs);
    }
  }

  const emails = cleanEmails(rawEmails, website);
  let status = "No Email Found";
  if (emails.length) status = "Email Found";
  if (!emails.length && !pagesChecked.length && errors.length) status = "Website Failed";

  return {
    emails,
    status,
    pagesChecked,
    errors
  };
}

async function fetchPageText(url, timeoutMs) {
  try {
    const response = await fetchWithSafeRedirects(url, timeoutMs, 3);
    if (!response.ok) {
      return { ok: false, url, text: "", error: `HTTP ${response.status}` };
    }

    if (isPrivatePageUrl(response.url || url)) {
      return { ok: false, url, text: "", error: "Private/login page skipped" };
    }

    const contentType = response.headers.get("content-type") || "";
    if (contentType && !/text\/html|text\/plain|application\/xhtml\+xml/i.test(contentType)) {
      return { ok: false, url, text: "", error: `Unsupported content type: ${contentType}` };
    }

    const text = await response.text();
    return {
      ok: true,
      url: normalizeWebsite(response.url || url) || url,
      text: text.slice(0, 2_000_000),
      error: ""
    };
  } catch (error) {
    return {
      ok: false,
      url,
      text: "",
      error: error.name === "AbortError" ? "Request timed out" : error.message || "Failed to fetch"
    };
  }
}

async function fetchWithSafeRedirects(url, timeoutMs, redirectsLeft) {
  await assertPublicUrl(url);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      redirect: "manual",
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 compatible lead extractor for public business contact discovery",
        Accept: "text/html,text/plain;q=0.9,*/*;q=0.5"
      }
    });

    if ([301, 302, 303, 307, 308].includes(response.status) && response.headers.get("location")) {
      if (redirectsLeft <= 0) throw new Error("Too many redirects");
      const nextUrl = new URL(response.headers.get("location"), url).href;
      await assertPublicUrl(nextUrl);
      return fetchWithSafeRedirects(nextUrl, timeoutMs, redirectsLeft - 1);
    }

    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

function extractEmailsFromText(text) {
  const decoded = decodeEmailText(text);
  const mailtoEmails = [...decoded.matchAll(/mailto:([^"'>?\s]+)/gi)].map((match) => match[1]);
  const textEmails = decoded.match(EMAIL_REGEX) || [];
  return [...textEmails, ...mailtoEmails].map(normalizeEmailCandidate).filter(Boolean);
}

function cleanEmails(emails, website) {
  const seen = new Set();
  const cleaned = emails
    .map(normalizeEmailCandidate)
    .filter(Boolean)
    .filter(isValidEmail)
    .filter((email) => !isFakeEmail(email))
    .filter((email) => !FILE_EXTENSIONS.some((extension) => email.endsWith(extension)))
    .filter((email) => email.length <= 90 && getPrefix(email).length <= 64)
    .filter((email) => !seen.has(email) && seen.add(email));

  const hasBetterThanNoReply = cleaned.some((email) => !BAD_PREFIXES.has(getPrefix(email)));
  const filtered = hasBetterThanNoReply ? cleaned.filter((email) => !BAD_PREFIXES.has(getPrefix(email))) : cleaned;
  const hasBetterThanAdmin = filtered.some((email) => getPrefix(email) !== "admin" && scoreEmail(email, website) > scoreEmail(`admin@${getDomainFromEmail(email)}`, website));
  const adminFiltered = hasBetterThanAdmin ? filtered.filter((email) => getPrefix(email) !== "admin") : filtered;
  return adminFiltered.sort((a, b) => scoreEmail(b, website) - scoreEmail(a, website) || a.localeCompare(b));
}

function scoreEmail(email, website) {
  const prefix = getPrefix(email);
  let score = 0;
  if (getDomainFromEmail(email) === getDomain(website)) score += 80;
  if (GOOD_PREFIXES.has(prefix)) score += prefix === "admin" ? 8 : 45;
  if (["sales", "marketing", "hello", "info", "contact"].includes(prefix)) score += 15;
  if (BAD_PREFIXES.has(prefix)) score -= 80;
  if (["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com"].includes(getDomainFromEmail(email))) score -= 30;
  return score;
}

function decodeEmailText(text) {
  return String(text || "")
    .replace(/&commat;/gi, "@")
    .replace(/&#64;/g, "@")
    .replace(/&period;/gi, ".")
    .replace(/&#46;/g, ".")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s*(?:\[at\]|\(at\))\s*/gi, "@")
    .replace(/\s*(?:\[dot\]|\(dot\))\s*/gi, ".")
    .replace(/([a-zA-Z0-9._%+-]+)\s+at\s+([a-zA-Z0-9.-]+)\s+dot\s+([a-zA-Z]{2,})/gi, "$1@$2.$3")
    .replace(/([a-zA-Z0-9._%+-]+)\s+at\s+([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi, "$1@$2");
}

function normalizeEmailCandidate(value) {
  return String(value || "")
    .replace(/^mailto:/i, "")
    .split("?")[0]
    .trim()
    .toLowerCase()
    .replace(/^[<("'[\s]+/, "")
    .replace(/[>)"',;:\]\s.]+$/, "");
}

function isValidEmail(email) {
  if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) return false;
  const domain = getDomainFromEmail(email);
  return Boolean(domain && !domain.includes("..") && domain.split(".").every(Boolean));
}

function isFakeEmail(email) {
  const domain = getDomainFromEmail(email);
  return FAKE_EMAIL_BLACKLIST.has(email) || PLACEHOLDER_DOMAINS.has(domain);
}

function buildContactUrls(website) {
  const base = new URL(website);
  const urls = CONTACT_PATHS.map((path) => {
    const url = new URL(base.origin);
    url.pathname = path;
    return normalizeWebsite(url.href);
  });
  return [...new Set(urls.filter(Boolean))];
}

function normalizeWebsite(value) {
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    if (!["http:", "https:"].includes(url.protocol)) return "";
    url.hash = "";
    url.hostname = url.hostname.toLowerCase();
    for (const key of [...url.searchParams.keys()]) {
      if (key.toLowerCase().startsWith("utm_") || ["fbclid", "gclid", "gbraid", "wbraid"].includes(key.toLowerCase())) {
        url.searchParams.delete(key);
      }
    }
    const path = url.pathname === "/" ? "" : url.pathname.replace(/\/+$/, "");
    const query = url.searchParams.toString();
    return `${url.protocol}//${url.hostname}${url.port ? `:${url.port}` : ""}${path}${query ? `?${query}` : ""}`;
  } catch {
    return "";
  }
}

function getDomain(url) {
  try {
    return new URL(normalizeWebsite(url)).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

function getDomainFromEmail(email) {
  return String(email || "").split("@")[1]?.replace(/^www\./, "") || "";
}

function getPrefix(email) {
  return String(email || "").split("@")[0] || "";
}

async function assertPublicUrl(url) {
  const parsed = new URL(normalizeWebsite(url));
  if (isBlockedHostname(parsed.hostname)) throw new Error("Private or local network URLs are blocked.");
  const records = await dns.lookup(parsed.hostname, { all: true });
  if (records.some((record) => isPrivateAddress(record.address))) {
    throw new Error("Private or local network addresses are blocked.");
  }
}

function isBlockedHostname(hostname) {
  const host = hostname.toLowerCase();
  return ["localhost", "127.0.0.1", "::1", "0.0.0.0"].includes(host);
}

function isPrivateAddress(address) {
  if (net.isIP(address) === 6) {
    const lower = address.toLowerCase();
    return lower === "::1" || lower.startsWith("fc") || lower.startsWith("fd") || lower.startsWith("fe80");
  }

  return (
    address.startsWith("10.") ||
    address.startsWith("127.") ||
    address.startsWith("192.168.") ||
    address.startsWith("169.254.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(address)
  );
}

function isPrivatePageUrl(url) {
  try {
    const path = new URL(url).pathname.toLowerCase();
    return /\/(login|log-in|signin|sign-in|account|dashboard|admin|wp-admin)(\/|$)/.test(path);
  } catch {
    return false;
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, Math.min(60000, Math.max(0, Number(ms) || 0))));
}

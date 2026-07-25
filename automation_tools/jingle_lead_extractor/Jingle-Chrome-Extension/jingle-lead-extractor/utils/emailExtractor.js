import {
  BAD_EMAIL_PREFIXES,
  FAKE_EMAIL_BLACKLIST,
  FILE_EXTENSION_BLACKLIST,
  GOOD_EMAIL_PREFIXES,
  PLACEHOLDER_DOMAINS
} from "./constants.js";
import { buildContactUrls, getDomain, isSameDomainEmail, isValidBusinessWebsite, normalizeWebsite } from "./urlUtils.js";

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const DEFAULT_OPTIONS = {
  delayMs: 1000,
  useLocalServerFallback: true,
  localServerUrl: "http://localhost:8787",
  maxPages: 8,
  timeoutMs: 12000
};

export function extractEmailsFromText(text) {
  const decoded = decodeEmailText(text);
  const mailtoEmails = extractMailtoEmails(decoded);
  const textEmails = decoded.match(EMAIL_REGEX) || [];

  return [...textEmails, ...mailtoEmails]
    .map(normalizeEmailCandidate)
    .filter(Boolean);
}

export function cleanEmails(emails, website = "") {
  const seen = new Set();
  const cleaned = (emails || [])
    .map(normalizeEmailCandidate)
    .filter(Boolean)
    .filter((email) => isValidEmail(email))
    .filter((email) => !isFakeOrPlaceholderEmail(email))
    .filter((email) => !isFileFalsePositive(email))
    .filter((email) => !isSuspiciouslyLong(email))
    .filter((email) => !seen.has(email) && seen.add(email));

  const hasBetterThanNoReply = cleaned.some((email) => !BAD_EMAIL_PREFIXES.includes(getEmailPrefix(email)));
  const noReplyFiltered = hasBetterThanNoReply
    ? cleaned.filter((email) => !BAD_EMAIL_PREFIXES.includes(getEmailPrefix(email)))
    : cleaned;
  const hasBetterThanAdmin = noReplyFiltered.some((email) => getEmailPrefix(email) !== "admin" && scoreEmail(email, website) > scoreEmail(`admin@${getEmailDomain(email)}`, website));
  const adminFiltered = hasBetterThanAdmin
    ? noReplyFiltered.filter((email) => getEmailPrefix(email) !== "admin")
    : noReplyFiltered;

  return adminFiltered.sort((a, b) => scoreEmail(b, website) - scoreEmail(a, website) || a.localeCompare(b));
}

export function scoreEmail(email, website = "") {
  const normalized = normalizeEmailCandidate(email);
  if (!normalized || !isValidEmail(normalized)) return -1000;

  const prefix = getEmailPrefix(normalized);
  const domain = getEmailDomain(normalized);
  let score = 0;

  if (isSameDomainEmail(normalized, website)) score += 80;
  if (GOOD_EMAIL_PREFIXES.includes(prefix)) score += prefix === "admin" ? 8 : 45;
  if (["sales", "marketing", "hello", "info", "contact"].includes(prefix)) score += 15;
  if (BAD_EMAIL_PREFIXES.includes(prefix)) score -= 80;
  if (["privacy", "legal", "abuse", "webmaster"].includes(prefix)) score -= 25;
  if (isPersonalEmailDomain(domain)) score -= 30;
  if (prefix.includes(".")) score -= 5;

  return score;
}

export function choosePrimaryEmail(emails, website = "") {
  return cleanEmails(emails, website)[0] || "";
}

export { buildContactUrls };

export async function fetchPageText(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        Accept: "text/html,text/plain;q=0.9,*/*;q=0.5"
      }
    });

    if (!response.ok) {
      return {
        ok: false,
        url,
        text: "",
        error: `HTTP ${response.status}`
      };
    }

    if (isPrivatePageUrl(response.url || url)) {
      return {
        ok: false,
        url,
        text: "",
        error: "Private/login page skipped"
      };
    }

    const contentType = response.headers.get("content-type") || "";
    if (contentType && !/text\/html|text\/plain|application\/xhtml\+xml/i.test(contentType)) {
      return {
        ok: false,
        url,
        text: "",
        error: `Unsupported content type: ${contentType}`
      };
    }

    const text = await response.text();
    return {
      ok: true,
      url: response.url || url,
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
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function extractEmailsFromWebsite(website, options = {}) {
  const config = { ...DEFAULT_OPTIONS, ...options };
  const normalizedWebsite = normalizeWebsite(website);
  const errors = [];
  const pagesChecked = [];
  const rawEmails = [];

  if (!normalizedWebsite || !isValidBusinessWebsite(normalizedWebsite)) {
    return {
      website: normalizedWebsite || website || "",
      emails: [],
      status: website ? "Website Failed" : "Website Missing",
      pagesChecked: [],
      errors: ["Invalid or unsupported website URL"]
    };
  }

  const urls = buildContactUrls(normalizedWebsite).slice(0, Math.max(1, Number(config.maxPages) || DEFAULT_OPTIONS.maxPages));

  for (let index = 0; index < urls.length; index += 1) {
    const url = urls[index];
    const result = await fetchPageText(url, config.timeoutMs);

    if (result.ok) {
      pagesChecked.push(normalizeWebsite(result.url) || url);
      rawEmails.push(...extractEmailsFromText(result.text));
    } else {
      errors.push(`${url}: ${result.error}`);
    }

    if (index < urls.length - 1) {
      await sleep(config.delayMs);
    }
  }

  const emails = cleanEmails(rawEmails, normalizedWebsite);
  if (emails.length) {
    return {
      website: normalizedWebsite,
      emails,
      status: "Email Found",
      pagesChecked,
      errors
    };
  }

  if (!pagesChecked.length && config.useLocalServerFallback && hasCorsLikeFailure(errors)) {
    return fetchEmailsWithLocalServer(normalizedWebsite, config);
  }

  if (!pagesChecked.length && errors.length) {
    return {
      website: normalizedWebsite,
      emails: [],
      status: hasCorsLikeFailure(errors) ? "CORS Failed - Use Local Helper Server" : "Website Failed",
      pagesChecked,
      errors
    };
  }

  return {
    website: normalizedWebsite,
    emails: [],
    status: "No Email Found",
    pagesChecked,
    errors
  };
}

export async function extractEmailsForLead(lead, options = {}) {
  if (!lead?.website) {
    return {
      ...lead,
      emails: lead?.emails || [],
      primaryEmail: lead?.primaryEmail || "",
      status: "Website Missing"
    };
  }

  const result = await extractEmailsFromWebsite(lead.website, options);
  const emails = cleanEmails([...(lead.emails || []), ...(result.emails || [])], lead.website);

  return {
    ...lead,
    website: normalizeWebsite(lead.website) || lead.website,
    emails,
    primaryEmail: emails[0] || "",
    status: emails.length ? "Email Found" : result.status
  };
}

export async function extractEmailsForLeads(leads, options = {}, onProgress) {
  const updated = [];
  const total = leads.length;

  for (let index = 0; index < leads.length; index += 1) {
    const lead = leads[index];
    const nextLead = await extractEmailsForLead(lead, options);
    updated.push(nextLead);

    if (typeof onProgress === "function") {
      onProgress(index + 1, total, nextLead, {
        website: nextLead.website,
        emails: nextLead.emails,
        status: nextLead.status
      });
    }

    if (index < leads.length - 1) {
      await sleep(options.delayMs ?? DEFAULT_OPTIONS.delayMs);
    }
  }

  return updated;
}

async function fetchEmailsWithLocalServer(website, config) {
  try {
    const baseUrl = String(config.localServerUrl || DEFAULT_OPTIONS.localServerUrl).replace(/\/$/, "");
    const response = await fetch(`${baseUrl}/extract-emails`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessName: "", website })
    });

    if (!response.ok) throw new Error(`Local helper HTTP ${response.status}`);

    const data = await response.json();
    if (!Array.isArray(data.emails)) throw new Error("Invalid local helper response");

    const emails = cleanEmails(data.emails, website);
    return {
      website: normalizeWebsite(data.website || website) || website,
      emails,
      status: emails.length ? "Email Found" : data.status || "No Email Found",
      pagesChecked: Array.isArray(data.pagesChecked) ? data.pagesChecked : [],
      errors: Array.isArray(data.errors) ? data.errors : []
    };
  } catch (error) {
    return {
      website,
      emails: [],
      status: "CORS Failed - Use Local Helper Server",
      pagesChecked: [],
      errors: [error.message || "Failed to fetch"]
    };
  }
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

function extractMailtoEmails(text) {
  const matches = [...String(text || "").matchAll(/mailto:([^"'>?\s]+)/gi)];
  return matches.map((match) => match[1]);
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
  const domain = getEmailDomain(email);
  if (!domain || domain.startsWith(".") || domain.endsWith(".") || domain.includes("..")) return false;
  return domain.split(".").every(Boolean);
}

function isFakeOrPlaceholderEmail(email) {
  const domain = getEmailDomain(email);
  if (FAKE_EMAIL_BLACKLIST.includes(email)) return true;
  if (PLACEHOLDER_DOMAINS.includes(domain)) return true;
  return false;
}

function isFileFalsePositive(email) {
  const lower = email.toLowerCase();
  return FILE_EXTENSION_BLACKLIST.some((extension) => lower.endsWith(extension));
}

function isSuspiciouslyLong(email) {
  return email.length > 90 || getEmailPrefix(email).length > 64;
}

function getEmailPrefix(email) {
  return String(email || "").split("@")[0] || "";
}

function getEmailDomain(email) {
  return String(email || "").split("@")[1]?.replace(/^www\./, "") || "";
}

function isPersonalEmailDomain(domain) {
  return [
    "gmail.com",
    "yahoo.com",
    "hotmail.com",
    "outlook.com",
    "icloud.com",
    "aol.com",
    "proton.me",
    "protonmail.com"
  ].includes(domain);
}

function hasCorsLikeFailure(errors) {
  return errors.some((error) => /failed to fetch|cors|load failed|networkerror/i.test(error));
}

function isPrivatePageUrl(url) {
  try {
    const path = new URL(url).pathname.toLowerCase();
    return /\/(login|log-in|signin|sign-in|account|dashboard|admin|wp-admin)(\/|$)/.test(path);
  } catch {
    return false;
  }
}

function sleep(ms) {
  const safeMs = Math.min(60000, Math.max(0, Number(ms) || 0));
  return new Promise((resolve) => setTimeout(resolve, safeMs));
}

import { COMMON_CONTACT_PATHS, SOCIAL_DIRECTORY_DOMAINS } from "./constants.js";

const TRACKING_PARAMS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "utm_id",
  "fbclid",
  "gclid",
  "gbraid",
  "wbraid",
  "mc_cid",
  "mc_eid"
]);

export function normalizeWebsite(url) {
  if (!url) return "";

  try {
    const parsed = new URL(addProtocol(String(url).trim()));
    if (!["http:", "https:"].includes(parsed.protocol)) return "";

    const cleaned = removeTrackingParams(parsed.href);
    if (!cleaned) return "";
    const cleanParsed = new URL(cleaned);
    cleanParsed.hash = "";
    cleanParsed.hostname = cleanParsed.hostname.toLowerCase();

    const protocol = cleanParsed.protocol;
    const host = cleanParsed.hostname;
    const port = cleanParsed.port ? `:${cleanParsed.port}` : "";
    const path = cleanParsed.pathname === "/" ? "" : cleanParsed.pathname.replace(/\/+$/, "");
    const query = cleanParsed.searchParams.toString();

    return `${protocol}//${host}${port}${path}${query ? `?${query}` : ""}`;
  } catch {
    return "";
  }
}

export function normalizeDomain(url) {
  return getDomain(url);
}

export function getDomain(url) {
  const normalized = normalizeWebsite(url);
  if (!normalized) return "";

  try {
    return new URL(normalized).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function isValidUrl(url) {
  try {
    const parsed = new URL(addProtocol(String(url || "").trim()));
    return ["http:", "https:"].includes(parsed.protocol);
  } catch {
    return false;
  }
}

export function isSameDomainEmail(email, website) {
  const emailDomain = String(email || "").split("@")[1]?.toLowerCase().replace(/^www\./, "");
  const websiteDomain = getDomain(website);
  return Boolean(emailDomain && websiteDomain && emailDomain === websiteDomain);
}

export function isValidBusinessWebsite(url) {
  const normalized = normalizeWebsite(url);
  if (!normalized) return false;

  try {
    const parsed = new URL(normalized);
    if (!["http:", "https:"].includes(parsed.protocol)) return false;

    const domain = parsed.hostname.toLowerCase().replace(/^www\./, "");
    const path = parsed.pathname.toLowerCase();

    if (["localhost", "127.0.0.1", "0.0.0.0"].includes(domain)) return false;
    if (domain === "google.com" && path.startsWith("/maps")) return false;
    if (domain.endsWith(".google.com") && path.startsWith("/maps")) return false;

    return !isSocialOrDirectoryUrl(normalized);
  } catch {
    return false;
  }
}

export function isSocialOrDirectoryUrl(url) {
  const normalized = normalizeWebsite(url);
  if (!normalized) return false;

  try {
    const parsed = new URL(normalized);
    const domain = parsed.hostname.toLowerCase().replace(/^www\./, "");
    const path = parsed.pathname.toLowerCase();

    if (domain === "google.com" && path.startsWith("/maps")) return true;
    return SOCIAL_DIRECTORY_DOMAINS.some((blocked) => domain === blocked || domain.endsWith(`.${blocked}`));
  } catch {
    return false;
  }
}

export function buildContactUrls(website) {
  const normalized = normalizeWebsite(website);
  if (!normalized) return [];

  try {
    const base = new URL(normalized);
    const urls = COMMON_CONTACT_PATHS.map((path) => {
      const next = new URL(base.origin);
      next.pathname = path;
      return normalizeWebsite(next.href);
    });
    return [...new Set(urls.filter(Boolean))];
  } catch {
    return [];
  }
}

export function removeTrackingParams(url) {
  try {
    const parsed = new URL(addProtocol(String(url || "").trim()));
    parsed.hash = "";
    for (const key of [...parsed.searchParams.keys()]) {
      const lowerKey = key.toLowerCase();
      if (TRACKING_PARAMS.has(lowerKey) || lowerKey.startsWith("utm_")) {
        parsed.searchParams.delete(key);
      }
    }
    return parsed.href;
  } catch {
    return "";
  }
}

export function addProtocol(url) {
  const value = String(url || "").trim();
  if (/^https?:\/\//i.test(value)) return value;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return value;
  return `https://${value}`;
}

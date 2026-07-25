import {
  BAD_EMAIL_PREFIXES,
  FAKE_EMAIL_BLACKLIST,
  FILE_EXTENSION_BLACKLIST,
  GOOD_EMAIL_PREFIXES,
  PLACEHOLDER_DOMAINS
} from "./constants.js";
import { getDomain, isSameDomainEmail } from "./urlUtils.js";

const GEMINI_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export function buildGeminiEmailValidationPrompt(lead) {
  const rawEmails = sanitizeRawEmails(lead.emails || []);

  return `
You are a business contact email validation assistant.

Your job is to clean and validate extracted business emails.

STRICT RULES:
- Return only valid JSON.
- Do not add explanation.
- Do not guess emails.
- Do not create fake emails.
- Only include emails that are present in rawEmails.
- Remove duplicate emails.
- Remove placeholder emails.
- Remove fake emails.
- Remove invalid emails.
- Remove image/file false positives.
- Remove emails that look like tracking strings.
- Prefer official business emails.
- Prefer same-domain emails.
- Keep multiple valid business emails if they are useful.
- If no valid email exists, return an empty emails array.

Business Name:
${lead.businessName || ""}

Website:
${lead.website || ""}

Raw Emails:
${JSON.stringify(rawEmails)}

Preferred email types:
sales@
marketing@
hello@
info@
contact@
office@
support@
service@
bookings@
catering@

Lower priority email types:
noreply@
no-reply@
privacy@
legal@
abuse@
webmaster@

Required JSON output:
{
  "businessName": "",
  "website": "",
  "emails": [],
  "primaryEmail": "",
  "status": ""
}

Status must be one of:
Validated
No Email Found
Gemini Failed

IMPORTANT:
The emails array must contain only emails from Raw Emails. Do not invent anything.
`.trim();
}

export async function callGeminiJson(prompt, apiKey) {
  if (!apiKey) throw new Error("Gemini API key missing. Add it in Settings.");

  const response = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: prompt
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: "application/json"
      }
    })
  });

  if (!response.ok) {
    const statusText = response.status === 400
      ? "Gemini API request failed. Check the API key and that the API is enabled."
      : `Gemini API request failed with status ${response.status}.`;
    throw new Error(statusText);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("") || "";

  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new Error("Gemini returned invalid JSON.");
  }
}

export function validateGeminiEmailOutput(geminiOutput, rawEmails, website = "") {
  const safeRawEmails = sanitizeRawEmails(rawEmails);
  const allowed = new Set(safeRawEmails.map((email) => email.toLowerCase()));
  const geminiEmails = Array.isArray(geminiOutput?.emails) ? geminiOutput.emails : [];
  const emails = sanitizeRawEmails(geminiEmails)
    .filter((email) => allowed.has(email.toLowerCase()))
    .filter((email) => isLocallyAcceptableEmail(email))
    .sort((a, b) => emailScore(b, website) - emailScore(a, website) || a.localeCompare(b));

  const primaryEmail = emails.includes(normalizeEmail(geminiOutput?.primaryEmail))
    ? normalizeEmail(geminiOutput.primaryEmail)
    : choosePrimaryEmail(emails, website);

  return {
    emails,
    primaryEmail: primaryEmail || "",
    status: emails.length ? "Validated" : "No Email Found"
  };
}

export async function validateEmailsWithGemini(lead, settings = {}) {
  if (!settings.enableGeminiValidation) {
    return { ...lead };
  }

  const rawEmails = sanitizeRawEmails(lead.emails || []);
  if (!rawEmails.length) {
    return {
      ...lead,
      emails: [],
      primaryEmail: "",
      status: "No Email Found"
    };
  }

  if (!settings.geminiApiKey) {
    return {
      ...lead,
      emails: rawEmails,
      primaryEmail: lead.primaryEmail || choosePrimaryEmail(rawEmails, lead.website),
      status: "Gemini Skipped - API Key Missing"
    };
  }

  try {
    const prompt = buildGeminiEmailValidationPrompt({ ...lead, emails: rawEmails });
    const geminiOutput = await callGeminiJson(prompt, settings.geminiApiKey);
    const validated = validateGeminiEmailOutput(geminiOutput, rawEmails, lead.website);

    return {
      ...lead,
      emails: validated.emails,
      primaryEmail: validated.primaryEmail,
      status: validated.status
    };
  } catch (error) {
    console.warn("Gemini validation failed:", error.message || error);
    return {
      ...lead,
      emails: lead.emails || [],
      primaryEmail: lead.primaryEmail || choosePrimaryEmail(lead.emails || rawEmails, lead.website),
      status: "Gemini Failed"
    };
  }
}

export async function validateLeadsWithGemini(leads, settings = {}, onProgress) {
  const updatedLeads = [];
  const targets = leads.filter((lead) => lead.emails?.length);
  let current = 0;

  for (const lead of leads) {
    if (!lead.emails?.length) {
      updatedLeads.push(lead.status === "No Email Found" ? lead : { ...lead, status: lead.status || "No Email Found" });
      continue;
    }

    current += 1;
    if (typeof onProgress === "function") {
      onProgress(current, targets.length, lead);
    }

    const updated = await validateEmailsWithGemini(lead, settings);
    updatedLeads.push(updated);

    if (current < targets.length) {
      await sleep(settings.delayMs ?? settings.delayBetweenRequestsMs ?? 1500);
    }
  }

  return updatedLeads;
}

export function choosePrimaryEmail(emails, website = "") {
  const cleaned = sanitizeRawEmails(emails).filter(isLocallyAcceptableEmail);
  if (!cleaned.length) return "";

  return cleaned.sort((a, b) => emailScore(b, website) - emailScore(a, website) || a.localeCompare(b))[0] || "";
}

export function sleep(ms) {
  const delay = Math.min(60000, Math.max(0, Number(ms) || 0));
  return new Promise((resolve) => setTimeout(resolve, delay));
}

function sanitizeRawEmails(emails) {
  const seen = new Set();
  return (emails || [])
    .map(normalizeEmail)
    .filter(Boolean)
    .filter((email) => EMAIL_REGEX.test(email))
    .filter((email) => !seen.has(email) && seen.add(email));
}

function normalizeEmail(value) {
  return String(value || "")
    .replace(/^mailto:/i, "")
    .split("?")[0]
    .trim()
    .toLowerCase()
    .replace(/^[<("'[\s]+/, "")
    .replace(/[>)"',;:\]\s.]+$/, "");
}

function isLocallyAcceptableEmail(email) {
  const domain = email.split("@")[1] || "";
  if (!EMAIL_REGEX.test(email)) return false;
  if (!domain.includes(".") || domain.includes("..") || domain.startsWith(".") || domain.endsWith(".")) return false;
  if (FAKE_EMAIL_BLACKLIST.includes(email)) return false;
  if (PLACEHOLDER_DOMAINS.includes(domain)) return false;
  if (FILE_EXTENSION_BLACKLIST.some((extension) => email.endsWith(extension))) return false;
  if (email.length > 90 || email.split("@")[0].length > 64) return false;
  if (/[?=&%]{2,}/.test(email)) return false;
  return true;
}

function emailScore(email, website = "") {
  const prefix = email.split("@")[0] || "";
  const domain = email.split("@")[1] || "";
  let score = 0;

  if (isSameDomainEmail(email, website)) score += 80;
  if (GOOD_EMAIL_PREFIXES.includes(prefix)) score += prefix === "admin" ? 8 : 45;
  if (["sales", "marketing", "hello", "info", "contact"].includes(prefix)) score += 15;
  if (BAD_EMAIL_PREFIXES.includes(prefix)) score -= 80;
  if (["privacy", "legal", "abuse", "webmaster"].includes(prefix)) score -= 25;
  if (isPersonalEmailDomain(domain)) score -= 30;

  const websiteDomain = getDomain(website);
  if (websiteDomain && domain !== websiteDomain) score -= 5;

  return score;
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

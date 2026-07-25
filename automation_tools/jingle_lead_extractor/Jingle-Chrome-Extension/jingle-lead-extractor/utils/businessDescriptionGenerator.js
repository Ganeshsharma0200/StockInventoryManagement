import { DEFAULT_SETTINGS } from "./constants.js";
import { isValidBusinessWebsite, normalizeWebsite } from "./urlUtils.js";

const GEMINI_BUSINESS_DESCRIPTION_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

const DESCRIPTION_PATHS = [
  "",
  "/about",
  "/about-us",
  "/services",
  "/contact",
  "/contact-us"
];

const PRIVATE_PATH_PATTERNS = [
  /\/login\b/i,
  /\/signin\b/i,
  /\/sign-in\b/i,
  /\/account\b/i,
  /\/checkout\b/i,
  /\/cart\b/i,
  /\/admin\b/i,
  /\/wp-admin\b/i
];

export async function fetchWebsiteTextForDescription(website, options = {}) {
  const normalizedWebsite = normalizeWebsite(website);
  const timeoutMs = Number(options.timeoutMs || 12000);
  const maxChars = Number(options.maxChars || 12000);

  if (!normalizedWebsite || !isValidBusinessWebsite(normalizedWebsite)) {
    return {
      website: normalizedWebsite,
      text: "",
      pagesChecked: [],
      status: "Website Fetch Failed",
      errors: ["Invalid or unsupported business website."]
    };
  }

  const urls = buildDescriptionUrls(normalizedWebsite);
  const pagesChecked = [];
  const errors = [];
  const textParts = [];

  for (const url of urls) {
    if (isPrivatePageUrl(url)) continue;

    pagesChecked.push(url);
    const result = await fetchDescriptionPage(url, timeoutMs);
    if (result.ok) {
      const cleanText = cleanWebsiteText(result.text);
      if (cleanText) textParts.push(cleanText);
    } else {
      errors.push(result.error || `Failed to fetch ${url}`);
    }

    if (textParts.join(" ").length >= maxChars) break;
  }

  const text = limitText(textParts.join("\n\n"), maxChars);

  if (!text) {
    return {
      website: normalizedWebsite,
      text: "",
      pagesChecked,
      status: "Website Fetch Failed",
      errors: errors.length ? errors : ["CORS or fetch failed"]
    };
  }

  return {
    website: normalizedWebsite,
    text,
    pagesChecked,
    status: "Website Text Ready",
    errors
  };
}

export function cleanWebsiteText(html = "") {
  let text = String(html || "");

  text = text
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
    .replace(/<header[\s\S]*?<\/header>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  text = decodeHtmlEntities(text);
  return limitText(
    text
      .replace(/\s+/g, " ")
      .replace(/\s+([.,;:!?])/g, "$1")
      .trim(),
    12000
  );
}

export function buildBusinessDescriptionPrompt({ website, websiteText }) {
  return `Act as an expert business analyst. I will provide you with a website link and website content. Your task is to deeply analyze the website and write a detailed description explaining what type of website it is and the exact nature of the business it operates.

You must strictly follow these rules:
Format: Write in a continuous paragraph format only. Do NOT use any headings, subheadings, titles, or bullet points.
Length: The description must be exactly 10 to 15 lines long.
Company Name: You MUST clearly mention the name of the company/organization operating the business.
Exclude Platform: Do NOT mention the name of the brand, CMS, or e-commerce platform the website is built or operated on, such as Shopify, WordPress, WooCommerce, Wix, Squarespace, etc.
Exclude Location: Do NOT mention the physical location, city, country, or geographic origin of the company.
Language: The output must be strictly in English.
No Citations: Do NOT include any in-text citations, reference numbers, links, or footnotes anywhere in the description.
No Guessing: Do not invent services or claims not supported by the provided website content.
Business Use: The description will be used to create a custom advertising jingle, so focus on products, services, target customers, brand feel, emotional appeal, and key selling points.

Website Link:
${website}

Website Content:
${websiteText}

Return only the final paragraph. Do not include any explanation.`;
}

export async function callGeminiForBusinessDescription(prompt, apiKey) {
  const trimmedKey = String(apiKey || "").trim();
  if (!trimmedKey) throw new Error("Gemini API key missing. Add it in Settings.");

  const response = await fetch(`${GEMINI_BUSINESS_DESCRIPTION_ENDPOINT}?key=${encodeURIComponent(trimmedKey)}`, {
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
        temperature: 0.3
      }
    })
  });

  if (!response.ok) {
    const errorText = await safeReadText(response);
    throw new Error(`Gemini business description request failed: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  const text = (data.candidates?.[0]?.content?.parts || [])
    .map((part) => part.text || "")
    .join("\n")
    .trim();

  if (!text) throw new Error("Gemini returned an empty business description.");
  return cleanBusinessDescription(text);
}

export async function generateBusinessDescriptionForLead(lead = {}, settings = {}) {
  const now = new Date().toISOString();
  const mergedSettings = { ...DEFAULT_SETTINGS, ...settings };
  const website = normalizeWebsite(lead.website || "");
  const manualWebsiteNotes = String(settings.manualWebsiteNotes || "").trim();

  if (!website || !isValidBusinessWebsite(website)) {
    return {
      ...lead,
      website,
      businessDescriptionStatus: "Website Fetch Failed",
      status: lead.status || "Website Missing",
      updatedAt: now
    };
  }

  if (!mergedSettings.geminiApiKey) {
    return {
      ...lead,
      website,
      businessDescriptionStatus: "Gemini API Key Missing",
      updatedAt: now
    };
  }

  try {
    let websiteText = manualWebsiteNotes;
    let websiteTextStatus = "Website Text Ready";

    if (!websiteText) {
      const fetchResult = await fetchWebsiteTextForDescription(website, {
        timeoutMs: settings.timeoutMs || 12000,
        maxChars: settings.maxChars || 12000
      });
      websiteText = fetchResult.text;
      websiteTextStatus = fetchResult.status;
    }

    if (!websiteText || websiteTextStatus !== "Website Text Ready") {
      return {
        ...lead,
        website,
        businessDescriptionStatus: "Website Fetch Failed",
        websiteTextSample: "",
        updatedAt: now
      };
    }

    const prompt = buildBusinessDescriptionPrompt({
      website,
      websiteText: limitText(websiteText, 12000)
    });
    const description = await callGeminiForBusinessDescription(prompt, mergedSettings.geminiApiKey);

    return {
      ...lead,
      website,
      businessDescription: description,
      businessDescriptionStatus: "Business Description Ready",
      businessDescriptionGeneratedAt: now,
      websiteTextSample: limitText(websiteText, 1000),
      status: "Business Description Ready",
      updatedAt: now
    };
  } catch (error) {
    console.warn("Business description generation failed:", error);
    return {
      ...lead,
      website,
      businessDescriptionStatus: "Business Description Failed",
      updatedAt: now
    };
  }
}

export async function generateBusinessDescriptionsForLeads(leads = [], settings = {}, onProgress) {
  const sourceLeads = Array.isArray(leads) ? leads : [];
  const targets = sourceLeads.filter((lead) => {
    if (!lead.website) return false;
    if (settings.forceRegenerate) return true;
    return !lead.businessDescription;
  });
  const updatedByKey = new Map();
  const delayMs = Number(settings.delayMs ?? settings.delayBetweenRequestsMs ?? DEFAULT_SETTINGS.delayMs);

  for (let index = 0; index < targets.length; index += 1) {
    const lead = targets[index];
    onProgress?.(index + 1, targets.length, lead);
    const updatedLead = await generateBusinessDescriptionForLead(lead, settings);
    updatedByKey.set(getInternalLeadKey(lead), updatedLead);
    if (index < targets.length - 1) await sleep(delayMs);
  }

  return sourceLeads.map((lead) => updatedByKey.get(getInternalLeadKey(lead)) || lead);
}

export function cleanBusinessDescription(text = "") {
  return String(text || "")
    .replace(/```[\s\S]*?```/g, (match) => match.replace(/```[a-z]*|```/gi, ""))
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*•]\s+/gm, "")
    .replace(/^\s*\d+[.)]\s+/gm, "")
    .replace(/\[[0-9]+\]/g, "")
    .replace(/\((?:source|citation|ref(?:erence)?)[:\s][^)]+\)/gi, "")
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, Number(ms) || 0)));
}

function buildDescriptionUrls(website) {
  const base = normalizeWebsite(website);
  const seen = new Set();

  return DESCRIPTION_PATHS.map((path) => {
    try {
      const url = new URL(path || "/", base);
      url.hash = "";
      const value = url.href.replace(/\/$/, path ? "" : "/");
      if (seen.has(value)) return "";
      seen.add(value);
      return value;
    } catch {
      return "";
    }
  }).filter(Boolean);
}

async function fetchDescriptionPage(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        Accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8"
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

    const contentType = response.headers.get("content-type") || "";
    if (contentType && !/text|html|xml/i.test(contentType)) {
      return {
        ok: false,
        url,
        text: "",
        error: `Unsupported content type: ${contentType}`
      };
    }

    return {
      ok: true,
      url: response.url || url,
      text: await response.text(),
      error: ""
    };
  } catch (error) {
    return {
      ok: false,
      url,
      text: "",
      error: error.name === "AbortError" ? "Fetch timed out" : "CORS or fetch failed"
    };
  } finally {
    clearTimeout(timer);
  }
}

function decodeHtmlEntities(text) {
  const replacements = {
    "&amp;": "&",
    "&nbsp;": " ",
    "&quot;": "\"",
    "&#34;": "\"",
    "&apos;": "'",
    "&#39;": "'",
    "&lt;": "<",
    "&gt;": ">"
  };

  return String(text || "").replace(/&(amp|nbsp|quot|apos|lt|gt);|&#(?:34|39);/g, (entity) => replacements[entity] || entity);
}

function isPrivatePageUrl(url) {
  return PRIVATE_PATH_PATTERNS.some((pattern) => pattern.test(url));
}

function limitText(text, maxChars) {
  const value = String(text || "").trim();
  if (value.length <= maxChars) return value;
  return value.slice(0, maxChars).replace(/\s+\S*$/, "").trim();
}

function getInternalLeadKey(lead = {}) {
  return `${normalizeWebsite(lead.website || "")}|${String(lead.businessName || "").trim().toLowerCase()}`;
}

async function safeReadText(response) {
  try {
    return await response.text();
  } catch {
    return "";
  }
}

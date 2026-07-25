import {
  AUDIO_STATUS,
  AUDIO_TOOL_URLS,
  DEFAULT_PAYMENT_CURRENCY,
  DEFAULT_PAYMENT_PRICE,
  DEFAULT_SETTINGS,
  DEFAULT_WATERMARK_REPEAT_SECONDS,
  DEFAULT_WATERMARK_TEXT,
  PAYMENT_CURRENCIES,
  PAYMENT_STATUS,
  PAYMENT_TOOL_URLS,
  STATUS_PRIORITY,
  STORAGE_KEYS
} from "./constants.js";
import { normalizeDomain, normalizeWebsite } from "./urlUtils.js";

const DEFAULT_STATS = {
  totalLeads: 0,
  websitesFound: 0,
  emailsFound: 0,
  duplicatesRemoved: 0,
  validated: 0,
  validatedCount: 0,
  noEmailFound: 0,
  failed: 0
};

export async function getFromStorage(key, defaultValue) {
  try {
    if (!globalThis.chrome?.storage?.local) return defaultValue;
    const result = await globalThis.chrome.storage.local.get(key);
    return result[key] ?? defaultValue;
  } catch (error) {
    console.warn(`Storage read failed for ${key}:`, error);
    return defaultValue;
  }
}

export async function saveToStorage(key, value) {
  try {
    if (!globalThis.chrome?.storage?.local) return false;
    await globalThis.chrome.storage.local.set({ [key]: value });
    return true;
  } catch (error) {
    console.warn(`Storage write failed for ${key}:`, error);
    return false;
  }
}

export async function getSettings() {
  const saved = await getFromStorage(STORAGE_KEYS.settings, {});
  return {
    ...DEFAULT_SETTINGS,
    ...saved,
    delayMs: saved.delayMs ?? saved.delayBetweenRequestsMs ?? DEFAULT_SETTINGS.delayMs,
    defaultLeadSource: saved.defaultLeadSource ?? saved.preferredLeadSource ?? DEFAULT_SETTINGS.defaultLeadSource,
    enableGeminiValidation: saved.enableGeminiValidation ?? DEFAULT_SETTINGS.enableGeminiValidation
  };
}

export async function saveSettings(settings = {}) {
  const current = await getSettings();
  const merged = {
    ...DEFAULT_SETTINGS,
    ...current,
    ...settings
  };

  merged.delayBetweenRequestsMs = merged.delayMs ?? merged.delayBetweenRequestsMs;
  merged.preferredLeadSource = merged.defaultLeadSource ?? merged.preferredLeadSource;

  return saveToStorage(STORAGE_KEYS.settings, merged);
}

export async function getNiches() {
  return cleanUniqueStrings(await getFromStorage(STORAGE_KEYS.niches, []));
}

export async function saveNiches(niches = []) {
  return saveToStorage(STORAGE_KEYS.niches, cleanUniqueStrings(niches));
}

export async function getMarkets() {
  const markets = await getFromStorage(STORAGE_KEYS.markets, []);
  return dedupeMarkets(Array.isArray(markets) ? markets : []);
}

export async function saveMarkets(markets = []) {
  return saveToStorage(STORAGE_KEYS.markets, dedupeMarkets(markets));
}

export async function getLeads() {
  const leads = await getFromStorage(STORAGE_KEYS.leads, []);
  return Array.isArray(leads) ? leads.map(normalizeLead) : [];
}

export async function saveLeads(leads = []) {
  const existingStats = await getFromStorage(STORAGE_KEYS.stats, DEFAULT_STATS);
  const { leads: normalizedLeads, duplicatesRemoved } = dedupeAndMergeLeads(Array.isArray(leads) ? leads : []);
  const saved = await saveToStorage(STORAGE_KEYS.leads, normalizedLeads);
  await updateStats({
    duplicatesRemoved: (existingStats.duplicatesRemoved || 0) + duplicatesRemoved
  });
  return saved;
}

export async function addOrMergeLead(newLead) {
  const leads = await getLeads();
  const normalizedNewLead = normalizeLead(newLead);
  const newKey = getLeadKey(normalizedNewLead);
  const existingIndex = leads.findIndex((lead) => getLeadKey(lead) === newKey);

  if (existingIndex >= 0) {
    const mergedLead = mergeLeads(leads[existingIndex], normalizedNewLead);
    leads[existingIndex] = mergedLead;
    await saveToStorage(STORAGE_KEYS.leads, leads);
    await updateStats({ duplicatesRemovedDelta: 1 });
    return {
      lead: mergedLead,
      added: false,
      merged: true,
      duplicate: true
    };
  }

  leads.push(normalizedNewLead);
  await saveToStorage(STORAGE_KEYS.leads, leads);
  await updateStats();
  return {
    lead: normalizedNewLead,
    added: true,
    merged: false,
    duplicate: false
  };
}

export async function addOrMergeLeads(leads = []) {
  const summary = {
    added: 0,
    merged: 0,
    duplicates: 0,
    total: Array.isArray(leads) ? leads.length : 0
  };

  for (const lead of Array.isArray(leads) ? leads : []) {
    const result = await addOrMergeLead(lead);
    if (result.added) summary.added += 1;
    if (result.merged) summary.merged += 1;
    if (result.duplicate) summary.duplicates += 1;
  }

  return summary;
}

export async function clearLeads() {
  await saveToStorage(STORAGE_KEYS.leads, []);
  await saveToStorage(STORAGE_KEYS.stats, { ...DEFAULT_STATS });
}

export async function clearAllData() {
  if (!globalThis.chrome?.storage?.local) return;
  await globalThis.chrome.storage.local.remove([
    STORAGE_KEYS.niches,
    STORAGE_KEYS.markets,
    STORAGE_KEYS.leads,
    STORAGE_KEYS.dailySelection,
    STORAGE_KEYS.stats
  ]);
}

export async function saveDailySelection(selection) {
  return saveToStorage(STORAGE_KEYS.dailySelection, selection || null);
}

export async function getDailySelection() {
  return getFromStorage(STORAGE_KEYS.dailySelection, null);
}

export async function getStats() {
  const leads = await getLeads();
  const savedStats = await getFromStorage(STORAGE_KEYS.stats, DEFAULT_STATS);
  const calculated = calculateStats(leads);

  return {
    ...calculated,
    duplicatesRemoved: savedStats.duplicatesRemoved || 0
  };
}

export async function updateStats(extraStats = {}) {
  const leads = await getLeads();
  const previous = await getFromStorage(STORAGE_KEYS.stats, DEFAULT_STATS);
  const calculated = calculateStats(leads);
  const duplicatesRemoved = extraStats.duplicatesRemoved != null
    ? extraStats.duplicatesRemoved
    : (previous.duplicatesRemoved || 0) + (extraStats.duplicatesRemovedDelta || 0);
  const stats = {
    ...calculated,
    duplicatesRemoved
  };

  await saveToStorage(STORAGE_KEYS.stats, stats);
  return stats;
}

export function normalizeLead(lead = {}) {
  const now = new Date().toISOString();
  const website = normalizeWebsite(lead.website || "");
  const emails = normalizeEmails(lead.emails);
  const primaryEmail = emails.includes(normalizeEmail(lead.primaryEmail)) ? normalizeEmail(lead.primaryEmail) : emails[0] || "";
  const jingleLyrics = cleanMultilineText(lead.jingleLyrics);
  const audioStatus = AUDIO_STATUS.includes(lead.audioStatus)
    ? lead.audioStatus
    : jingleLyrics
      ? "Lyrics Ready"
      : "Not Started";

  const status = cleanText(lead.status) || (emails.length ? "Email Found" : website ? "Website Found" : "New");

  return {
    businessName: cleanText(lead.businessName),
    website,
    emails,
    primaryEmail,
    source: cleanText(lead.source),
    niche: cleanText(lead.niche),
    market: cleanText(lead.market),
    city: cleanText(lead.city),
    country: cleanText(lead.country),
    status,
    businessDescription: cleanText(lead.businessDescription),
    businessDescriptionStatus: cleanText(lead.businessDescriptionStatus) || "Not Started",
    businessDescriptionGeneratedAt: cleanText(lead.businessDescriptionGeneratedAt),
    websiteTextSample: cleanText(lead.websiteTextSample),
    jingleConcepts: normalizeJingleConcepts(lead.jingleConcepts),
    selectedJingleConcept: cleanText(lead.selectedJingleConcept),
    jingleLyrics,
    jingleVoiceType: cleanText(lead.jingleVoiceType),
    jingleVocalStyle: cleanText(lead.jingleVocalStyle),
    jingleInstrumentalCues: cleanText(lead.jingleInstrumentalCues),
    jingleOutro: cleanText(lead.jingleOutro),
    jingleTrimSection: cleanText(lead.jingleTrimSection),
    jingleLyricsStatus: cleanText(lead.jingleLyricsStatus) || "Not Started",
    jingleLyricsGeneratedAt: cleanText(lead.jingleLyricsGeneratedAt),
    audioStatus,
    aiMusicToolUrl: cleanText(lead.aiMusicToolUrl) || AUDIO_TOOL_URLS.aiStudio,
    mp3FileNote: cleanText(lead.mp3FileNote),
    wavFileNote: cleanText(lead.wavFileNote),
    watermarkedPreviewNote: cleanText(lead.watermarkedPreviewNote),
    finalAudioNote: cleanText(lead.finalAudioNote),
    watermarkText: cleanText(lead.watermarkText) || DEFAULT_WATERMARK_TEXT,
    watermarkRepeatSeconds: normalizeWatermarkRepeatSeconds(lead.watermarkRepeatSeconds),
    audioWorkflowNotes: cleanMultilineText(lead.audioWorkflowNotes),
    audioUpdatedAt: cleanText(lead.audioUpdatedAt),
    paymentStatus: PAYMENT_STATUS.includes(lead.paymentStatus) ? lead.paymentStatus : "Not Started",
    paymentProductTitle: cleanText(lead.paymentProductTitle),
    paymentPageDescription: cleanMultilineText(lead.paymentPageDescription),
    paymentPrice: cleanPaymentPrice(lead.paymentPrice || DEFAULT_PAYMENT_PRICE),
    paymentCurrency: PAYMENT_CURRENCIES.includes(lead.paymentCurrency) ? lead.paymentCurrency : DEFAULT_PAYMENT_CURRENCY,
    gumroadUrl: cleanText(lead.gumroadUrl) || PAYMENT_TOOL_URLS.gumroad,
    paymentLink: cleanText(lead.paymentLink),
    paymentNotes: cleanMultilineText(lead.paymentNotes),
    paymentUpdatedAt: cleanText(lead.paymentUpdatedAt),
    createdAt: lead.createdAt || now,
    updatedAt: lead.updatedAt || now
  };
}

export function getLeadKey(lead = {}) {
  const normalizedLead = normalizeLead(lead);
  const domain = normalizeDomain(normalizedLead.website);
  if (domain) return `website:${domain}`;

  const name = cleanText(normalizedLead.businessName).toLowerCase();
  const market = cleanText(normalizedLead.market || [normalizedLead.city, normalizedLead.country].filter(Boolean).join(", ")).toLowerCase();
  return `name:${name}|market:${market}`;
}

function dedupeAndMergeLeads(leads) {
  const byKey = new Map();
  let duplicatesRemoved = 0;

  for (const lead of leads) {
    const normalized = normalizeLead(lead);
    const key = getLeadKey(normalized);
    if (!key || key === "name:|market:") continue;

    if (byKey.has(key)) {
      byKey.set(key, mergeLeads(byKey.get(key), normalized));
      duplicatesRemoved += 1;
    } else {
      byKey.set(key, normalized);
    }
  }

  return {
    leads: [...byKey.values()],
    duplicatesRemoved
  };
}

function mergeLeads(existingLead, incomingLead) {
  const existing = normalizeLead(existingLead);
  const incoming = normalizeLead(incomingLead);
  const emails = mergeEmails(existing.emails, incoming.emails);
  const now = new Date().toISOString();
  const businessDescription = incoming.businessDescription || existing.businessDescription;
  const jingleLyrics = incoming.jingleLyrics || existing.jingleLyrics;
  const audioStatus = chooseAudioStatus(existing.audioStatus, incoming.audioStatus);
  const paymentStatus = choosePaymentStatus(existing.paymentStatus, incoming.paymentStatus);

  // Emails are merged instead of overwritten so a later extractor cannot erase useful addresses.
  return {
    ...existing,
    businessName: existing.businessName || incoming.businessName,
    website: chooseBetterWebsite(existing.website, incoming.website),
    emails,
    primaryEmail: emails.includes(incoming.primaryEmail) ? incoming.primaryEmail : existing.primaryEmail || emails[0] || "",
    source: existing.source || incoming.source,
    niche: existing.niche || incoming.niche,
    market: existing.market || incoming.market,
    city: existing.city || incoming.city,
    country: existing.country || incoming.country,
    status: chooseBetterStatus(existing.status, incoming.status, emails),
    businessDescription,
    businessDescriptionStatus: chooseBusinessDescriptionStatus(
      existing.businessDescriptionStatus,
      incoming.businessDescriptionStatus,
      businessDescription
    ),
    businessDescriptionGeneratedAt: incoming.businessDescriptionGeneratedAt || existing.businessDescriptionGeneratedAt,
    websiteTextSample: incoming.websiteTextSample || existing.websiteTextSample,
    jingleConcepts: incoming.jingleConcepts.length ? incoming.jingleConcepts : existing.jingleConcepts,
    selectedJingleConcept: incoming.selectedJingleConcept || existing.selectedJingleConcept,
    jingleLyrics,
    jingleVoiceType: incoming.jingleVoiceType || existing.jingleVoiceType,
    jingleVocalStyle: incoming.jingleVocalStyle || existing.jingleVocalStyle,
    jingleInstrumentalCues: incoming.jingleInstrumentalCues || existing.jingleInstrumentalCues,
    jingleOutro: incoming.jingleOutro || existing.jingleOutro,
    jingleTrimSection: incoming.jingleTrimSection || existing.jingleTrimSection,
    jingleLyricsStatus: chooseJingleLyricsStatus(existing.jingleLyricsStatus, incoming.jingleLyricsStatus, jingleLyrics),
    jingleLyricsGeneratedAt: incoming.jingleLyricsGeneratedAt || existing.jingleLyricsGeneratedAt,
    audioStatus,
    aiMusicToolUrl: incoming.aiMusicToolUrl !== AUDIO_TOOL_URLS.aiStudio ? incoming.aiMusicToolUrl : existing.aiMusicToolUrl || incoming.aiMusicToolUrl,
    mp3FileNote: incoming.mp3FileNote || existing.mp3FileNote,
    wavFileNote: incoming.wavFileNote || existing.wavFileNote,
    watermarkedPreviewNote: incoming.watermarkedPreviewNote || existing.watermarkedPreviewNote,
    finalAudioNote: incoming.finalAudioNote || existing.finalAudioNote,
    watermarkText: incoming.watermarkText !== DEFAULT_WATERMARK_TEXT ? incoming.watermarkText : existing.watermarkText || incoming.watermarkText,
    watermarkRepeatSeconds: chooseWatermarkRepeatSeconds(existing.watermarkRepeatSeconds, incoming.watermarkRepeatSeconds),
    audioWorkflowNotes: incoming.audioWorkflowNotes || existing.audioWorkflowNotes,
    audioUpdatedAt: incoming.audioUpdatedAt || existing.audioUpdatedAt,
    paymentStatus,
    paymentProductTitle: incoming.paymentProductTitle || existing.paymentProductTitle,
    paymentPageDescription: incoming.paymentPageDescription || existing.paymentPageDescription,
    paymentPrice: incoming.paymentPrice !== DEFAULT_PAYMENT_PRICE ? incoming.paymentPrice : existing.paymentPrice || incoming.paymentPrice,
    paymentCurrency: incoming.paymentCurrency !== DEFAULT_PAYMENT_CURRENCY ? incoming.paymentCurrency : existing.paymentCurrency || incoming.paymentCurrency,
    gumroadUrl: incoming.gumroadUrl !== PAYMENT_TOOL_URLS.gumroad ? incoming.gumroadUrl : existing.gumroadUrl || incoming.gumroadUrl,
    paymentLink: incoming.paymentLink || existing.paymentLink,
    paymentNotes: incoming.paymentNotes || existing.paymentNotes,
    paymentUpdatedAt: incoming.paymentUpdatedAt || existing.paymentUpdatedAt,
    createdAt: existing.createdAt || incoming.createdAt || now,
    updatedAt: now
  };
}

function calculateStats(leads) {
  return {
    totalLeads: leads.length,
    websitesFound: leads.filter((lead) => Boolean(lead.website)).length,
    emailsFound: leads.filter((lead) => Array.isArray(lead.emails) && lead.emails.length > 0).length,
    duplicatesRemoved: 0,
    validated: leads.filter((lead) => lead.status === "Validated").length,
    validatedCount: leads.filter((lead) => lead.status === "Validated").length,
    noEmailFound: leads.filter((lead) => lead.status === "No Email Found").length,
    failed: leads.filter((lead) => String(lead.status || "").includes("Failed")).length
  };
}

function chooseBetterStatus(oldStatus, newStatus, emails = []) {
  const oldIndex = getStatusPriorityIndex(oldStatus);
  const newIndex = getStatusPriorityIndex(newStatus);
  const bestStatus = newIndex < oldIndex ? newStatus : oldStatus;

  if (emails.length && getStatusPriorityIndex(bestStatus) > getStatusPriorityIndex("Email Found")) {
    return "Email Found";
  }
  if (bestStatus && STATUS_PRIORITY.includes(bestStatus)) return bestStatus;
  if (emails.length) return "Email Found";
  return bestStatus || oldStatus || newStatus || "New";
}

function chooseBusinessDescriptionStatus(oldStatus, newStatus, description) {
  if (description) return "Business Description Ready";
  if (oldStatus === "Business Description Ready") return oldStatus;
  if (newStatus && newStatus !== "Not Started") return newStatus;
  return oldStatus || newStatus || "Not Started";
}

function chooseJingleLyricsStatus(oldStatus, newStatus, lyrics) {
  if (lyrics) return "Jingle Lyrics Ready";
  if (oldStatus === "Jingle Lyrics Ready") return oldStatus;
  if (newStatus && newStatus !== "Not Started") return newStatus;
  return oldStatus || newStatus || "Not Started";
}

function chooseAudioStatus(oldStatus, newStatus) {
  const order = [
    "Final Audio Ready",
    "Watermark Added",
    "WAV Converted",
    "MP3 Created",
    "Lyrics Ready",
    "Not Started",
    "Audio Workflow Failed"
  ];
  const oldIndex = order.indexOf(oldStatus);
  const newIndex = order.indexOf(newStatus);

  if (newIndex >= 0 && (oldIndex < 0 || newIndex < oldIndex)) return newStatus;
  if (oldIndex >= 0) return oldStatus;
  return newStatus || oldStatus || "Not Started";
}

function chooseWatermarkRepeatSeconds(existingValue, incomingValue) {
  if (incomingValue && incomingValue !== DEFAULT_WATERMARK_REPEAT_SECONDS) return incomingValue;
  return existingValue || incomingValue || DEFAULT_WATERMARK_REPEAT_SECONDS;
}

function choosePaymentStatus(oldStatus, newStatus) {
  const order = [
    "Payment Link Ready",
    "Gumroad Product Created",
    "Payment Draft Ready",
    "Not Started",
    "Payment Failed"
  ];
  const oldIndex = order.indexOf(oldStatus);
  const newIndex = order.indexOf(newStatus);

  if (newIndex >= 0 && (oldIndex < 0 || newIndex < oldIndex)) return newStatus;
  if (oldIndex >= 0) return oldStatus;
  return newStatus || oldStatus || "Not Started";
}

function getStatusPriorityIndex(status) {
  const exactIndex = STATUS_PRIORITY.indexOf(status);
  if (exactIndex >= 0) return exactIndex;
  if (String(status || "").includes("Failed")) return STATUS_PRIORITY.indexOf("Failed");
  return STATUS_PRIORITY.length;
}

function chooseBetterWebsite(existingWebsite, incomingWebsite) {
  if (!existingWebsite) return incomingWebsite || "";
  if (!incomingWebsite) return existingWebsite;
  if (existingWebsite.startsWith("http://") && incomingWebsite.startsWith("https://")) return incomingWebsite;
  if (existingWebsite.startsWith("https://") && incomingWebsite.startsWith("http://")) return existingWebsite;
  if (incomingWebsite.length < existingWebsite.length && normalizeDomain(existingWebsite) === normalizeDomain(incomingWebsite)) {
    return incomingWebsite;
  }
  return existingWebsite;
}

function cleanUniqueStrings(values) {
  const seen = new Set();
  return (Array.isArray(values) ? values : [])
    .map(cleanText)
    .filter(Boolean)
    .filter((value) => {
      const key = value.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function dedupeMarkets(markets) {
  const seen = new Set();
  return (Array.isArray(markets) ? markets : [])
    .map((market) => {
      const country = cleanText(market.country);
      const city = cleanText(market.city);
      const label = cleanText(market.label) || [city, country].filter(Boolean).join(", ");
      return { country, city, label };
    })
    .filter((market) => market.city || market.label)
    .filter((market) => {
      const key = `${market.city}|${market.country}|${market.label}`.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function normalizeEmails(emails) {
  return mergeEmails([], Array.isArray(emails) ? emails : []);
}

function normalizeJingleConcepts(concepts) {
  return (Array.isArray(concepts) ? concepts : [])
    .map((concept, index) => ({
      option: Number(concept.option) || index + 1,
      name: cleanText(concept.name),
      hook: cleanText(concept.hook),
      voiceType: cleanText(concept.voiceType),
      reason: cleanText(concept.reason)
    }))
    .filter((concept) => concept.name || concept.hook || concept.reason);
}

function normalizeWatermarkRepeatSeconds(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return DEFAULT_WATERMARK_REPEAT_SECONDS;
  return Math.min(60, Math.max(1, Math.round(number)));
}

function cleanPaymentPrice(value) {
  const price = String(value || "").trim().replace(/[^\d.]/g, "");
  return price || DEFAULT_PAYMENT_PRICE;
}

function mergeEmails(oldEmails = [], newEmails = []) {
  const seen = new Set();
  return [...oldEmails, ...newEmails]
    .map(normalizeEmail)
    .filter(Boolean)
    .filter((email) => {
      if (seen.has(email)) return false;
      seen.add(email);
      return true;
    });
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function cleanMultilineText(value) {
  return String(value || "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

import { DEFAULT_SETTINGS, STORAGE_KEYS } from "../utils/constants.js";

chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.local.get([
    STORAGE_KEYS.settings,
    STORAGE_KEYS.niches,
    STORAGE_KEYS.markets,
    STORAGE_KEYS.leads,
    STORAGE_KEYS.stats
  ]);

  const initialValues = {};

  if (!existing[STORAGE_KEYS.settings]) {
    initialValues[STORAGE_KEYS.settings] = { ...DEFAULT_SETTINGS };
  }
  if (!existing[STORAGE_KEYS.niches]) {
    initialValues[STORAGE_KEYS.niches] = [];
  }
  if (!existing[STORAGE_KEYS.markets]) {
    initialValues[STORAGE_KEYS.markets] = [];
  }
  if (!existing[STORAGE_KEYS.leads]) {
    initialValues[STORAGE_KEYS.leads] = [];
  }
  if (!existing[STORAGE_KEYS.stats]) {
    initialValues[STORAGE_KEYS.stats] = {
      totalLeads: 0,
      websitesFound: 0,
      emailsFound: 0,
      validatedCount: 0,
      validated: 0,
      noEmailFound: 0,
      failed: 0,
      duplicatesRemoved: 0
    };
  }

  if (Object.keys(initialValues).length) {
    await chrome.storage.local.set(initialValues);
  }

  console.log("Jingle Lead Extractor ready.");
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "JLE_PING") {
    sendResponse({ ok: true, name: "Jingle Lead Extractor" });
    return true;
  }
  return false;
});

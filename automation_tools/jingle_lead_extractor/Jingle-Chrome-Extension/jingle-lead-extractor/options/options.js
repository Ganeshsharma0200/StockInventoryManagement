import { DEFAULT_SETTINGS, STORAGE_KEYS } from "../utils/constants.js";

const OPTIONS_DEFAULTS = {
  geminiApiKey: "",
  geoapifyApiKey: "",
  yelpApiKey: "",
  foursquareApiKey: "",
  dailyLeadLimit: 25,
  delayMs: 1500,
  defaultLeadSource: "overpass",
  enableGeminiValidation: true
};

const els = {};

document.addEventListener("DOMContentLoaded", initOptions);

export async function initOptions() {
  cacheElements();
  bindEvents();
  await loadSettings();
  showOptionsStatus("Settings loaded.", "info");
}

function cacheElements() {
  Object.assign(els, {
    geminiApiKey: document.getElementById("geminiApiKey"),
    geoapifyApiKey: document.getElementById("geoapifyApiKey"),
    yelpApiKey: document.getElementById("yelpApiKey"),
    foursquareApiKey: document.getElementById("foursquareApiKey"),
    dailyLeadLimit: document.getElementById("dailyLeadLimit"),
    delayBetweenRequests: document.getElementById("delayMs") || document.getElementById("delayBetweenRequests"),
    defaultLeadSource: document.getElementById("defaultLeadSource"),
    enableGeminiValidation: document.getElementById("enableGeminiValidation"),
    saveSettingsBtn: document.getElementById("saveSettingsBtn"),
    resetSettingsBtn: document.getElementById("resetSettingsBtn"),
    closeSettingsBtn: document.getElementById("closeSettingsBtn"),
    statusMessage: document.getElementById("optionsStatus") || document.getElementById("statusMessage")
  });
}

function bindEvents() {
  els.saveSettingsBtn?.addEventListener("click", saveSettings);
  els.resetSettingsBtn?.addEventListener("click", resetSettings);
  els.closeSettingsBtn?.addEventListener("click", () => window.close());

  document.querySelectorAll(".toggle-secret").forEach((button) => {
    button.addEventListener("click", () => toggleSecret(button));
  });
}

export async function loadSettings() {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEYS.settings);
    const stored = result[STORAGE_KEYS.settings] || {};
    const settings = normalizeSettings(stored);

    els.geminiApiKey.value = settings.geminiApiKey;
    els.geoapifyApiKey.value = settings.geoapifyApiKey;
    els.yelpApiKey.value = settings.yelpApiKey;
    els.foursquareApiKey.value = settings.foursquareApiKey;
    els.dailyLeadLimit.value = settings.dailyLeadLimit;
    els.delayBetweenRequests.value = settings.delayMs;
    els.defaultLeadSource.value = settings.defaultLeadSource;
    els.enableGeminiValidation.checked = settings.enableGeminiValidation;
  } catch (error) {
    console.error(error);
    showOptionsStatus("Failed to load settings.", "error");
  }
}

export async function saveSettings() {
  try {
    const settings = {
      geminiApiKey: els.geminiApiKey.value.trim(),
      geoapifyApiKey: els.geoapifyApiKey.value.trim(),
      yelpApiKey: els.yelpApiKey.value.trim(),
      foursquareApiKey: els.foursquareApiKey.value.trim(),
      dailyLeadLimit: clampNumber(els.dailyLeadLimit.value, 1, 250, OPTIONS_DEFAULTS.dailyLeadLimit),
      delayMs: clampNumber(els.delayBetweenRequests.value, 500, 60000, OPTIONS_DEFAULTS.delayMs),
      defaultLeadSource: els.defaultLeadSource.value || OPTIONS_DEFAULTS.defaultLeadSource,
      enableGeminiValidation: els.enableGeminiValidation.checked
    };

    const compatibleSettings = {
      ...DEFAULT_SETTINGS,
      ...settings,
      delayBetweenRequestsMs: settings.delayMs,
      preferredLeadSource: settings.defaultLeadSource,
      geminiModel: DEFAULT_SETTINGS.geminiModel,
      localHelperUrl: DEFAULT_SETTINGS.localHelperUrl
    };

    await chrome.storage.local.set({ [STORAGE_KEYS.settings]: compatibleSettings });
    showOptionsStatus("Settings saved successfully.", "success");
  } catch (error) {
    console.error(error);
    showOptionsStatus("Failed to save settings.", "error");
  }
}

export async function resetSettings() {
  try {
    const reset = {
      ...DEFAULT_SETTINGS,
      ...OPTIONS_DEFAULTS,
      delayBetweenRequestsMs: OPTIONS_DEFAULTS.delayMs,
      preferredLeadSource: OPTIONS_DEFAULTS.defaultLeadSource
    };

    await chrome.storage.local.set({ [STORAGE_KEYS.settings]: reset });
    await loadSettings();
    showOptionsStatus("Settings reset.", "success");
  } catch (error) {
    console.error(error);
    showOptionsStatus("Failed to reset settings.", "error");
  }
}

export function showOptionsStatus(message, type = "info") {
  if (!els.statusMessage) return;
  els.statusMessage.textContent = message || "";
  els.statusMessage.className = `options-status ${type}`;
}

function normalizeSettings(stored) {
  const merged = {
    ...OPTIONS_DEFAULTS,
    ...DEFAULT_SETTINGS,
    ...stored
  };

  const delayMs = stored.delayMs ?? stored.delayBetweenRequestsMs ?? OPTIONS_DEFAULTS.delayMs;
  const defaultLeadSource = stored.defaultLeadSource ?? stored.preferredLeadSource ?? OPTIONS_DEFAULTS.defaultLeadSource;
  const enableGeminiValidation = Object.hasOwn(stored, "enableGeminiValidation")
    ? Boolean(stored.enableGeminiValidation)
    : Boolean(stored.geminiApiKey) || OPTIONS_DEFAULTS.enableGeminiValidation;

  return {
    ...merged,
    delayMs,
    defaultLeadSource,
    enableGeminiValidation,
    dailyLeadLimit: clampNumber(merged.dailyLeadLimit, 1, 250, OPTIONS_DEFAULTS.dailyLeadLimit)
  };
}

function toggleSecret(button) {
  const input = document.getElementById(button.dataset.target);
  if (!input) return;

  const nextType = input.type === "password" ? "text" : "password";
  input.type = nextType;
  button.textContent = nextType === "password" ? "Show" : "Hide";
}

function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(number)));
}

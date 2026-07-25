import { AUDIO_TOOL_URLS, LEAD_SOURCES, PAYMENT_TOOL_URLS, STORAGE_KEYS } from "../utils/constants.js";
import { buildSearchQuery, parseMarketFile, parseNicheFile, selectDailyCombination } from "../utils/fileParser.js";
import { exportLeadsToCSV } from "../utils/csvExporter.js";
import { extractEmailsForLeads, extractEmailsFromWebsite } from "../utils/emailExtractor.js";
import { findBusinesses } from "../utils/apiSources.js";
import { validateLeadsWithGemini } from "../utils/geminiValidator.js";
import {
  generateBusinessDescriptionForLead,
  generateBusinessDescriptionsForLeads
} from "../utils/businessDescriptionGenerator.js";
import {
  generateJingleLyricsForLead,
  generateJingleLyricsForLeads
} from "../utils/jingleLyricsGenerator.js";
import {
  markAudioStatus,
  normalizeAudioWorkflowFields,
  updateAudioWorkflowForLead,
  validateAudioWorkflowData
} from "../utils/audioWorkflowManager.js";
import {
  generatePaymentDraftForLead,
  markPaymentStatus,
  normalizePaymentWorkflowFields,
  updatePaymentWorkflowForLead,
  validatePaymentWorkflowData
} from "../utils/paymentWorkflowManager.js";
import { getDomain, isValidBusinessWebsite, normalizeWebsite } from "../utils/urlUtils.js";
import {
  addOrMergeLead,
  clearLeads,
  getLeadKey,
  getLeads,
  getMarkets,
  getNiches,
  getSettings,
  getStats,
  saveMarkets,
  saveNiches,
  saveLeads,
  saveSettings,
  updateStats
} from "../utils/storage.js";

const els = {};

document.addEventListener("DOMContentLoaded", initPopup);

export async function initPopup() {
  cacheElements();
  bindEvents();
  await refreshDashboard();
  showStatus("Ready to build today's lead list.", "info");
}

function cacheElements() {
  Object.assign(els, {
    nicheFile: document.getElementById("nicheFileInput") || document.getElementById("nicheFile"),
    marketFile: document.getElementById("marketFileInput") || document.getElementById("marketFile"),
    nicheCountLabel: document.getElementById("nicheCount") || document.getElementById("nicheCountLabel"),
    marketCountLabel: document.getElementById("marketCount") || document.getElementById("marketCountLabel"),
    nicheSelect: document.getElementById("nicheSelect"),
    marketSelect: document.getElementById("marketSelect"),
    selectedQueryPreview: document.getElementById("selectedQueryPreview"),
    sourceSelect: document.getElementById("leadSourceSelect") || document.getElementById("sourceSelect"),
    dailyLimitInput: document.getElementById("dailyLeadLimitInput") || document.getElementById("dailyLimitInput"),
    autoSelectBtn: document.getElementById("autoSelectBtn"),
    startSearchBtn: document.getElementById("startSearchBtn"),
    extractCurrentBtn: document.getElementById("extractCurrentWebsiteBtn") || document.getElementById("extractCurrentBtn"),
    extractAllEmailsBtn: document.getElementById("extractAllEmailsBtn"),
    captureMapsBtn: document.getElementById("captureMapsBtn"),
    validateGeminiBtn: document.getElementById("validateGeminiBtn"),
    exportCsvBtn: document.getElementById("exportCsvBtn"),
    clearDataBtn: document.getElementById("clearDataBtn"),
    footerClearBtn: document.getElementById("footerClearBtn"),
    openSettingsBtn: document.getElementById("openSettingsBtn"),
    statusMessage: document.getElementById("statusMessage"),
    resultsBody: document.getElementById("resultsTableBody") || document.getElementById("resultsBody"),
    resultCountLabel: document.getElementById("resultCountLabel"),
    totalLeadsCount: document.getElementById("totalLeadsCount"),
    websitesFoundCount: document.getElementById("websitesFoundCount"),
    emailsFoundCount: document.getElementById("emailsFoundCount"),
    duplicatesRemovedCount: document.getElementById("duplicatesRemovedCount"),
    leadWorkflowSelect: document.getElementById("leadWorkflowSelect"),
    generateDescriptionBtn: document.getElementById("generateDescriptionBtn"),
    generateDescriptionsBtn: document.getElementById("generateDescriptionsBtn") || document.getElementById("generateAllDescriptionsBtn"),
    copyDescriptionBtn: document.getElementById("copyDescriptionBtn"),
    manualWebsiteNotes: document.getElementById("manualWebsiteNotes"),
    businessDescriptionOutput: document.getElementById("businessDescriptionOutput"),
    generateJingleLyricsBtn: document.getElementById("generateJingleLyricsBtn"),
    generateAllJingleLyricsBtn: document.getElementById("generateAllJingleLyricsBtn"),
    copyJingleLyricsBtn: document.getElementById("copyJingleLyricsBtn"),
    jingleLyricsOutput: document.getElementById("jingleLyricsOutput"),
    jingleVoiceType: document.getElementById("jingleVoiceType"),
    jingleVocalStyle: document.getElementById("jingleVocalStyle"),
    jingleInstrumentalCues: document.getElementById("jingleInstrumentalCues"),
    jingleOutro: document.getElementById("jingleOutro"),
    jingleTrimSection: document.getElementById("jingleTrimSection"),
    jingleWorkflowStatus: document.getElementById("jingleWorkflowStatus"),
    audioWorkflowStatus: document.getElementById("audioWorkflowStatus"),
    audioJingleLyricsPreview: document.getElementById("audioJingleLyricsPreview"),
    audioCopyLyricsBtn: document.getElementById("audioCopyLyricsBtn"),
    openAiStudioBtn: document.getElementById("openAiStudioBtn"),
    openMp3ToWavBtn: document.getElementById("openMp3ToWavBtn"),
    openWatermarkToolBtn: document.getElementById("openWatermarkToolBtn"),
    audioStatusSelect: document.getElementById("audioStatusSelect"),
    mp3FileNote: document.getElementById("mp3FileNote"),
    wavFileNote: document.getElementById("wavFileNote"),
    watermarkedPreviewNote: document.getElementById("watermarkedPreviewNote"),
    finalAudioNote: document.getElementById("finalAudioNote"),
    watermarkText: document.getElementById("watermarkText"),
    watermarkRepeatSeconds: document.getElementById("watermarkRepeatSeconds"),
    audioWorkflowNotes: document.getElementById("audioWorkflowNotes"),
    saveAudioWorkflowBtn: document.getElementById("saveAudioWorkflowBtn"),
    markMp3CreatedBtn: document.getElementById("markMp3CreatedBtn"),
    markWavConvertedBtn: document.getElementById("markWavConvertedBtn"),
    markWatermarkAddedBtn: document.getElementById("markWatermarkAddedBtn"),
    markFinalAudioReadyBtn: document.getElementById("markFinalAudioReadyBtn"),
    paymentWorkflowStatus: document.getElementById("paymentWorkflowStatus"),
    generatePaymentDraftBtn: document.getElementById("generatePaymentDraftBtn"),
    copyPaymentTitleBtn: document.getElementById("copyPaymentTitleBtn"),
    copyPaymentDescriptionBtn: document.getElementById("copyPaymentDescriptionBtn"),
    openGumroadBtn: document.getElementById("openGumroadBtn"),
    paymentProductTitle: document.getElementById("paymentProductTitle"),
    paymentPageDescription: document.getElementById("paymentPageDescription"),
    paymentPrice: document.getElementById("paymentPrice"),
    paymentCurrency: document.getElementById("paymentCurrency"),
    gumroadUrl: document.getElementById("gumroadUrl"),
    paymentLink: document.getElementById("paymentLink"),
    paymentNotes: document.getElementById("paymentNotes"),
    paymentStatusSelect: document.getElementById("paymentStatusSelect"),
    savePaymentWorkflowBtn: document.getElementById("savePaymentWorkflowBtn"),
    markGumroadCreatedBtn: document.getElementById("markGumroadCreatedBtn"),
    markPaymentLinkReadyBtn: document.getElementById("markPaymentLinkReadyBtn")
  });
}

function bindEvents() {
  els.nicheFile?.addEventListener("change", handleNicheFileUpload);
  els.marketFile?.addEventListener("change", handleMarketFileUpload);
  els.nicheSelect?.addEventListener("change", updateSelectedQueryPreview);
  els.marketSelect?.addEventListener("change", updateSelectedQueryPreview);
  els.sourceSelect?.addEventListener("change", handleSourceChange);
  els.dailyLimitInput?.addEventListener("change", handleDailyLimitChange);
  els.autoSelectBtn?.addEventListener("click", handleAutoSelectToday);
  els.startSearchBtn?.addEventListener("click", handleStartSearch);
  els.extractCurrentBtn?.addEventListener("click", handleExtractCurrentWebsite);
  els.extractAllEmailsBtn?.addEventListener("click", handleExtractEmailsForAllLeads);
  els.captureMapsBtn?.addEventListener("click", handleCaptureVisibleMaps);
  els.validateGeminiBtn?.addEventListener("click", handleValidateWithGemini);
  els.exportCsvBtn?.addEventListener("click", handleExportCSV);
  els.clearDataBtn?.addEventListener("click", handleClearData);
  els.footerClearBtn?.addEventListener("click", handleClearData);
  els.openSettingsBtn?.addEventListener("click", openOptionsPage);
  els.leadWorkflowSelect?.addEventListener("change", handleWorkflowLeadSelection);
  els.generateDescriptionBtn?.addEventListener("click", () => handleGenerateDescriptionForLead());
  els.generateDescriptionsBtn?.addEventListener("click", handleGenerateDescriptionsForAllLeads);
  els.copyDescriptionBtn?.addEventListener("click", () => handleCopyBusinessDescription());
  els.generateJingleLyricsBtn?.addEventListener("click", handleGenerateJingleLyricsForLead);
  els.generateAllJingleLyricsBtn?.addEventListener("click", handleGenerateJingleLyricsForAll);
  els.copyJingleLyricsBtn?.addEventListener("click", handleCopyJingleLyrics);
  els.audioCopyLyricsBtn?.addEventListener("click", handleAudioCopyLyrics);
  els.openAiStudioBtn?.addEventListener("click", handleOpenAiStudio);
  els.openMp3ToWavBtn?.addEventListener("click", handleOpenMp3ToWav);
  els.openWatermarkToolBtn?.addEventListener("click", handleOpenWatermarkTool);
  els.saveAudioWorkflowBtn?.addEventListener("click", handleSaveAudioWorkflow);
  els.markMp3CreatedBtn?.addEventListener("click", handleMarkMp3Created);
  els.markWavConvertedBtn?.addEventListener("click", handleMarkWavConverted);
  els.markWatermarkAddedBtn?.addEventListener("click", handleMarkWatermarkAdded);
  els.markFinalAudioReadyBtn?.addEventListener("click", handleMarkFinalAudioReady);
  els.generatePaymentDraftBtn?.addEventListener("click", handleGeneratePaymentDraft);
  els.copyPaymentTitleBtn?.addEventListener("click", handleCopyPaymentTitle);
  els.copyPaymentDescriptionBtn?.addEventListener("click", handleCopyPaymentDescription);
  els.openGumroadBtn?.addEventListener("click", handleOpenGumroad);
  els.savePaymentWorkflowBtn?.addEventListener("click", handleSavePaymentWorkflow);
  els.markGumroadCreatedBtn?.addEventListener("click", handleMarkGumroadCreated);
  els.markPaymentLinkReadyBtn?.addEventListener("click", handleMarkPaymentLinkReady);
}

export async function refreshDashboard() {
  await Promise.all([loadCounts(), renderDropdowns(), renderStats(), renderLeadsTable(), renderWorkflowLeads()]);
  updateSelectedQueryPreview();
}

async function refreshPopup() {
  return refreshDashboard();
}

export async function loadCounts() {
  const [niches, markets] = await Promise.all([safeCall(getNiches, []), safeCall(getMarkets, [])]);
  if (els.nicheCountLabel) els.nicheCountLabel.textContent = `Niches loaded: ${niches.length}`;
  if (els.marketCountLabel) els.marketCountLabel.textContent = `Markets loaded: ${markets.length}`;
}

export async function renderDropdowns() {
  const [niches, markets, settings] = await Promise.all([
    safeCall(getNiches, []),
    safeCall(getMarkets, []),
    safeCall(getSettings, {})
  ]);

  renderNicheOptions(niches);
  renderMarketOptions(markets);
  renderLeadSource(settings.defaultLeadSource || settings.preferredLeadSource || "overpass");
  if (els.dailyLimitInput) els.dailyLimitInput.value = settings.dailyLeadLimit || 25;
}

export function updateSelectedQueryPreview() {
  const niche = els.nicheSelect?.value || "";
  const market = readSelectedMarket();

  if (!els.selectedQueryPreview) return;
  if (!niche || !market) {
    els.selectedQueryPreview.textContent = "Select a niche and market to preview the query.";
    return;
  }

  els.selectedQueryPreview.textContent = buildSearchQuery(niche, market);
}

export async function renderStats() {
  const stats = await safeCall(getStats, {});

  setText(els.totalLeadsCount, stats.totalLeads || 0);
  setText(els.websitesFoundCount, stats.websitesFound || 0);
  setText(els.emailsFoundCount, stats.emailsFound || 0);
  setText(els.duplicatesRemovedCount, stats.duplicatesRemoved || 0);
}

export async function renderLeadsTable() {
  const leads = await safeCall(getLeads, []);
  if (els.resultCountLabel) els.resultCountLabel.textContent = `${leads.length} lead${leads.length === 1 ? "" : "s"}`;
  if (!els.resultsBody) return;

  els.resultsBody.innerHTML = "";

  if (!leads.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.className = "empty-state";
    cell.textContent = "No leads yet. Upload files and start your first search.";
    row.append(cell);
    els.resultsBody.append(row);
    return;
  }

  leads.forEach((lead) => {
    const row = document.createElement("tr");
    row.append(
      textCell(lead.businessName || "Unnamed Business"),
      websiteCell(lead.website),
      emailCell(lead.emails),
      statusCell(lead.status)
    );
    els.resultsBody.append(row);
  });
}

export async function renderWorkflowLeadDropdown() {
  if (!els.leadWorkflowSelect) return;

  const leads = await safeCall(getLeads, []);
  const previous = els.leadWorkflowSelect.value;
  const leadsWithWebsites = leads.filter((lead) => lead.website);

  els.leadWorkflowSelect.innerHTML = "";

  if (!leadsWithWebsites.length) {
    els.leadWorkflowSelect.append(new Option("No website leads yet", ""));
    if (els.businessDescriptionOutput) els.businessDescriptionOutput.value = "";
    resetJingleWorkflowDisplay();
    resetAudioWorkflowDisplay();
    resetPaymentWorkflowDisplay();
    return;
  }

  leadsWithWebsites.forEach((lead) => {
    const labelParts = [
      lead.businessName || compactWebsite(lead.website) || "Unnamed Business",
      lead.jingleLyrics ? "Jingle ready" : lead.businessDescription ? "Description ready" : "No description"
    ];
    els.leadWorkflowSelect.append(new Option(labelParts.join(" - "), getLeadKey(lead)));
  });

  if ([...els.leadWorkflowSelect.options].some((option) => option.value === previous)) {
    els.leadWorkflowSelect.value = previous;
  }

  await handleWorkflowLeadChange();
}

export async function renderWorkflowLeads() {
  return renderWorkflowLeadDropdown();
}

export function showStatus(message, type = "info") {
  if (!els.statusMessage) return;
  els.statusMessage.textContent = message || "";
  els.statusMessage.className = `status-message ${type}`;
}

export async function handleNicheFileUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  try {
    const text = await file.text();
    const niches = parseNicheFile(text);
    await saveNiches(niches);
    await refreshPopup();
    showStatus(`Saved ${niches.length} niche${niches.length === 1 ? "" : "s"}.`, "success");
  } catch (error) {
    console.error(error);
    showStatus("Failed to upload niches file.", "error");
  }
}

export async function handleMarketFileUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  try {
    const text = await file.text();
    const markets = parseMarketFile(text);
    await saveMarkets(markets);
    await refreshPopup();
    showStatus(`Saved ${markets.length} market${markets.length === 1 ? "" : "s"}.`, "success");
  } catch (error) {
    console.error(error);
    showStatus("Failed to upload markets file.", "error");
  }
}

export async function handleAutoSelectToday() {
  const [niches, markets] = await Promise.all([safeCall(getNiches, []), safeCall(getMarkets, [])]);
  const selection = selectDailyCombination(niches, markets);

  if (!selection) {
    showStatus("Upload niches and markets before auto selection.", "error");
    return;
  }

  els.nicheSelect.value = selection.niche;
  els.marketSelect.value = JSON.stringify(selection.market);
  await chrome.storage.local.set({ [STORAGE_KEYS.dailySelection]: selection });
  updateSelectedQueryPreview();
  showStatus(`Today's target is ${selection.niche} in ${selection.market.label}.`, "success");
}

export async function handleStartSearch() {
  const niche = els.nicheSelect?.value || "";
  const market = readSelectedMarket();
  const source = els.sourceSelect?.value || "overpass";
  const settings = await safeCall(getSettings, {});
  const limit = clampNumber(els.dailyLimitInput?.value, 1, 250, settings.dailyLeadLimit || 25);

  if (!niche || !market) {
    showStatus("Select a niche and market first.", "error");
    return;
  }

  await saveSettings({
    ...settings,
    dailyLeadLimit: limit,
    defaultLeadSource: source,
    preferredLeadSource: source
  });

  if (source === "googleMapsManual") {
    showStatus("Manual Google Maps mode only captures visible results from the active tab.", "info");
    await handleCaptureVisibleMaps();
    return;
  }

  showStatus("Searching businesses...", "info");
  setBusy(els.startSearchBtn, true, "Searching...");

  try {
    const searchSettings = {
      ...settings,
      delayMs: settings.delayMs ?? settings.delayBetweenRequestsMs ?? 1500
    };
    const leads = await findBusinesses({ source, niche, market, limit, settings: searchSettings });

    if (!leads.length) {
      showStatus("No businesses with websites found. Try another source or market.", "info");
      return;
    }

    for (const lead of leads) {
      await addOrMergeLead(lead);
    }
    await updateStats();
    await refreshPopup();
    showStatus(`Found ${leads.length} businesses with websites.`, "success");
  } catch (error) {
    console.error(error);
    const message = error.message || "Lead search failed. Check settings and try again.";
    const noResults = message.toLowerCase().includes("no businesses with websites");
    showStatus(noResults ? "No businesses with websites found. Try another source or market." : message, noResults ? "info" : "error");
  } finally {
    setBusy(els.startSearchBtn, false, "Start Search");
  }
}

export async function handleExtractCurrentWebsite() {
  showStatus("Extracting emails from website...", "info");
  setBusy(els.extractCurrentBtn, true, "Extracting...");

  try {
    const tab = await getActiveTab();
    const website = normalizeWebsite(tab?.url || "");

    if (!website || !isValidBusinessWebsite(website)) {
      showStatus("Open a business website first.", "error");
      return;
    }

    const settings = await safeCall(getSettings, {});
    const extraction = await extractEmailsFromWebsite(website, getEmailExtractionOptions(settings));
    const allEmails = uniqueEmails(extraction.emails || []);
    const market = readSelectedMarket();
    const businessName = tab?.title || getDomain(website) || "Current Website";

    await addOrMergeLead({
      businessName,
      website: extraction.website || website,
      emails: allEmails,
      primaryEmail: allEmails[0] || "",
      source: "Current Website",
      niche: els.nicheSelect?.value || "",
      market: market?.label || "",
      city: market?.city || "",
      country: market?.country || "",
      status: extraction.status,
      createdAt: new Date().toISOString()
    });

    await updateStats();
    await refreshPopup();
    if (allEmails.length) {
      showStatus(`Found ${allEmails.length} emails from current website.`, "success");
    } else if (extraction.status === "CORS Failed - Use Local Helper Server") {
      showStatus("Website blocked browser fetch. Start local helper server and try again.", "error");
    } else if (extraction.status === "No Email Found") {
      showStatus("No emails found.", "info");
    } else {
      showStatus(extraction.status || "Website email extraction finished.", "info");
    }
  } catch (error) {
    console.error(error);
    showStatus("Email extraction failed. Try the optional local helper server for CORS-blocked websites.", "error");
  } finally {
    setBusy(els.extractCurrentBtn, false, "Extract Emails From Current Website");
  }
}

export async function handleExtractEmailsForAllLeads() {
  showStatus("Preparing saved leads for email extraction...", "info");
  setBusy(els.extractAllEmailsBtn, true, "Extracting...");

  try {
    const [leads, settings] = await Promise.all([safeCall(getLeads, []), safeCall(getSettings, {})]);

    if (!leads.length) {
      showStatus("No leads available. Run business search first.", "info");
      return;
    }

    const leadsWithWebsites = leads.filter((lead) => lead.website && isValidBusinessWebsite(lead.website));
    if (!leadsWithWebsites.length) {
      showStatus("No websites available for email extraction.", "info");
      return;
    }

    const targets = leadsWithWebsites.filter((lead) => !lead.emails?.length);
    if (!targets.length) {
      showStatus("All saved website leads already have emails or have been checked.", "success");
      return;
    }

    let foundCount = 0;
    const options = getEmailExtractionOptions(settings);
    const updatedTargets = await extractEmailsForLeads(targets, options, (currentIndex, total, lead) => {
      if (lead.emails?.length) foundCount += 1;
      showStatus(`Extracting emails ${currentIndex}/${total}: ${lead.businessName || lead.website}`, "info");
    });

    for (const updatedLead of updatedTargets) {
      await addOrMergeLead(updatedLead);
    }

    await updateStats();
    await refreshPopup();
    showStatus(`Email extraction completed. Found emails for ${foundCount} leads.`, foundCount ? "success" : "info");
  } catch (error) {
    console.error(error);
    showStatus(error.message || "Email extraction for saved leads failed.", "error");
  } finally {
    setBusy(els.extractAllEmailsBtn, false, "Extract Emails For Saved Leads");
  }
}

export async function handleCaptureVisibleMaps() {
  showStatus("Capturing only visible Google Maps results from the active tab...", "info");
  setBusy(els.captureMapsBtn, true, "Capturing...");

  try {
    const tab = await getActiveTab();
    if (!tab?.id) {
      showStatus("No active tab found. Please open Google Maps and search first.", "error");
      return;
    }

    const response = await sendMessageToTabWithInjection(tab.id, {
      action: "CAPTURE_VISIBLE_MAPS_RESULTS"
    });

    if (!response?.success) {
      const message = response?.message || "Please open Google Maps and search for businesses first.";
      showStatus(message, message.includes("No visible") ? "info" : "error");
      return;
    }

    const niche = els.nicheSelect?.value || "";
    const market = readSelectedMarket();
    let added = 0;

    for (const item of response.leads || []) {
      await addOrMergeLead({
        businessName: item.businessName || "Google Maps Result",
        website: item.website || "",
        emails: [],
        primaryEmail: "",
        source: "Manual Google Maps Capture",
        niche,
        market: market?.label || "",
        city: market?.city || "",
        country: market?.country || "",
        status: item.website ? "Website Found" : "Website Missing",
        createdAt: item.createdAt || new Date().toISOString()
      });
      added += 1;
    }

    await updateStats();
    await refreshPopup();
    showStatus(`Captured ${added} visible businesses from Google Maps.`, added ? "success" : "info");
  } catch (error) {
    console.error(error);
    showStatus(error.message || "Visible Google Maps capture failed.", "error");
  } finally {
    setBusy(els.captureMapsBtn, false, "Capture Visible Google Maps Results");
  }
}

export async function handleValidateWithGemini() {
  const settings = await safeCall(getSettings, {});
  if (!settings.enableGeminiValidation) {
    showStatus("Gemini validation is disabled in settings.", "warning");
    return;
  }

  if (!settings.geminiApiKey) {
    showStatus("Gemini API key missing. Add it in Settings.", "error");
    return;
  }

  const leads = await safeCall(getLeads, []);
  const leadsWithEmails = leads.filter((lead) => lead.emails?.length);

  if (!leadsWithEmails.length) {
    showStatus("No leads with emails available for validation.", "warning");
    return;
  }

  showStatus("Validating emails with Gemini...", "info");
  setBusy(els.validateGeminiBtn, true, "Validating...");

  try {
    const validationSettings = {
      ...settings,
      delayMs: settings.delayMs ?? settings.delayBetweenRequestsMs ?? 1500
    };
    const validated = await validateLeadsWithGemini(leads, validationSettings, (currentIndex, total, lead) => {
      showStatus(`Validating ${currentIndex} of ${total}: ${lead.businessName || lead.website}`, "info");
    });
    const validatedCount = validated.filter((lead) => lead.status === "Validated").length;
    const failedCount = validated.filter((lead) => lead.status === "Gemini Failed").length;

    await saveLeads(validated);
    await updateStats();
    await refreshPopup();

    if (failedCount) {
      showStatus(`Gemini validation completed. Validated ${validatedCount} leads. Some leads failed Gemini validation but original emails were kept.`, "warning");
    } else {
      showStatus(`Gemini validation completed. Validated ${validatedCount} leads.`, "success");
    }
  } catch (error) {
    console.error(error);
    showStatus("Gemini validation failed. Check your API key and try again.", "error");
  } finally {
    setBusy(els.validateGeminiBtn, false, "Validate With Gemini");
  }
}

export async function handleGenerateDescriptionForLead(leadKey = "") {
  const selectedKey = leadKey || els.leadWorkflowSelect?.value || "";
  if (!selectedKey) {
    showStatus("Select a lead with a website first.", "warning");
    return;
  }

  const settings = await safeCall(getSettings, {});
  if (!settings.geminiApiKey) {
    showStatus("Gemini API key missing. Add it in Settings.", "error");
    return;
  }

  const leads = await safeCall(getLeads, []);
  const lead = findLeadByKey(leads, selectedKey);
  if (!lead) {
    showStatus("Selected lead was not found. Refresh the popup and try again.", "error");
    return;
  }

  if (!lead.website) {
    showStatus("Selected lead does not have a website.", "warning");
    return;
  }

  setBusy(els.generateDescriptionBtn, true, "Generating...");
  showStatus(`Generating business description for ${lead.businessName || lead.website}...`, "info");

  try {
    const updatedLead = await generateBusinessDescriptionForLead(lead, {
      ...settings,
      delayMs: settings.delayMs ?? settings.delayBetweenRequestsMs ?? 1500,
      manualWebsiteNotes: els.manualWebsiteNotes?.value || ""
    });

    const updatedLeads = leads.map((item) => (getLeadKey(item) === selectedKey ? updatedLead : item));
    await saveLeads(updatedLeads);
    await updateStats();
    await refreshDashboard();

    if (els.leadWorkflowSelect) els.leadWorkflowSelect.value = getLeadKey(updatedLead);
    if (els.businessDescriptionOutput) els.businessDescriptionOutput.value = updatedLead.businessDescription || "";

    if (updatedLead.businessDescriptionStatus === "Business Description Ready") {
      showStatus("Business description generated successfully.", "success");
    } else if (updatedLead.businessDescriptionStatus === "Website Fetch Failed") {
      showStatus("Website fetch failed. Try local helper server or paste website text manually.", "warning");
    } else {
      showStatus(updatedLead.businessDescriptionStatus || "Business description generation failed.", "error");
    }
  } catch (error) {
    console.error(error);
    showStatus(error.message || "Business description generation failed.", "error");
  } finally {
    setBusy(els.generateDescriptionBtn, false, "Generate Business Description");
  }
}

export async function handleGenerateDescriptionsForAllLeads() {
  const settings = await safeCall(getSettings, {});
  if (!settings.geminiApiKey) {
    showStatus("Gemini API key missing. Add it in Settings.", "error");
    return;
  }

  const leads = await safeCall(getLeads, []);
  const targets = leads.filter((lead) => lead.website && !lead.businessDescription);

  if (!leads.length) {
    showStatus("No leads available. Run business search first.", "warning");
    return;
  }

  if (!targets.length) {
    showStatus("No leads with websites need business descriptions.", "info");
    return;
  }

  setBusy(els.generateDescriptionsBtn, true, "Generating...");
  showStatus("Generating business descriptions...", "info");

  try {
    const updatedLeads = await generateBusinessDescriptionsForLeads(
      leads,
      {
        ...settings,
        delayMs: settings.delayMs ?? settings.delayBetweenRequestsMs ?? 1500
      },
      (currentIndex, total, lead) => {
        showStatus(`Generating description ${currentIndex} of ${total}: ${lead.businessName || lead.website}`, "info");
      }
    );

    const readyCount = updatedLeads.filter((lead) => lead.businessDescriptionStatus === "Business Description Ready").length;
    await saveLeads(updatedLeads);
    await updateStats();
    await refreshDashboard();
    showStatus(`Business descriptions completed. ${readyCount} leads have descriptions ready.`, "success");
  } catch (error) {
    console.error(error);
    showStatus(error.message || "Business description batch generation failed.", "error");
  } finally {
    setBusy(els.generateDescriptionsBtn, false, "Generate Descriptions");
  }
}

export async function handleCopyBusinessDescription(leadKey = "") {
  const selectedKey = leadKey || els.leadWorkflowSelect?.value || "";
  let description = els.businessDescriptionOutput?.value?.trim() || "";

  if (!description && selectedKey) {
    const leads = await safeCall(getLeads, []);
    description = findLeadByKey(leads, selectedKey)?.businessDescription || "";
  }

  if (!description) {
    showStatus("No business description available to copy.", "warning");
    return;
  }

  try {
    await copyToClipboard(description);
    showStatus("Business description copied.", "success");
  } catch (error) {
    console.error(error);
    showStatus("Could not copy description. Select the text and copy manually.", "error");
  }
}

export async function handleGenerateJingleLyricsForLead() {
  const selectedKey = els.leadWorkflowSelect?.value || "";
  if (!selectedKey) {
    showStatus("Select a lead first.", "warning");
    return;
  }

  const settings = await safeCall(getSettings, {});
  if (!settings.geminiApiKey) {
    showStatus("Gemini API key missing. Add it in Settings.", "error");
    return;
  }

  const leads = await safeCall(getLeads, []);
  const lead = findLeadByKey(leads, selectedKey);

  if (!lead) {
    showStatus("Selected lead was not found. Refresh the popup and try again.", "error");
    return;
  }

  if (!lead.businessDescription) {
    showStatus("Generate business description first.", "warning");
    updateWorkflowStatusBadge("Business Description Missing");
    return;
  }

  setBusy(els.generateJingleLyricsBtn, true, "Generating...");
  showStatus(`Generating jingle lyrics for ${lead.businessName || lead.website}...`, "info");
  updateWorkflowStatusBadge("Generating");

  try {
    const updatedLead = await generateJingleLyricsForLead(lead, {
      ...settings,
      delayMs: settings.delayMs ?? settings.delayBetweenRequestsMs ?? 1500
    });
    const updatedLeads = leads.map((item) => (getLeadKey(item) === selectedKey ? updatedLead : item));

    await saveLeads(updatedLeads);
    await updateStats();
    await refreshDashboard();

    if (els.leadWorkflowSelect) els.leadWorkflowSelect.value = getLeadKey(updatedLead);
    await handleWorkflowLeadChange();

    if (updatedLead.jingleLyricsStatus === "Jingle Lyrics Ready") {
      showStatus("Jingle lyrics generated successfully.", "success");
    } else if (updatedLead.jingleLyricsStatus === "Business Description Missing") {
      showStatus("Generate business description first.", "warning");
    } else if (updatedLead.jingleLyricsStatus === "Gemini API Key Missing") {
      showStatus("Gemini API key missing. Add it in Settings.", "error");
    } else {
      showStatus("Jingle lyrics generation failed. Existing data was kept.", "error");
    }
  } catch (error) {
    console.error(error);
    showStatus(error.message || "Jingle lyrics generation failed.", "error");
  } finally {
    setBusy(els.generateJingleLyricsBtn, false, "Generate Jingle Lyrics");
  }
}

export async function handleGenerateJingleLyricsForAll() {
  const settings = await safeCall(getSettings, {});
  if (!settings.geminiApiKey) {
    showStatus("Gemini API key missing. Add it in Settings.", "error");
    return;
  }

  const leads = await safeCall(getLeads, []);
  const targets = leads.filter((lead) => lead.businessDescription && !lead.jingleLyrics);

  if (!leads.length) {
    showStatus("No leads available. Run business search first.", "warning");
    return;
  }

  if (!targets.length) {
    showStatus("No leads with business descriptions need jingle lyrics.", "info");
    return;
  }

  setBusy(els.generateAllJingleLyricsBtn, true, "Generating...");
  showStatus("Generating jingle lyrics...", "info");

  try {
    const updatedLeads = await generateJingleLyricsForLeads(
      leads,
      {
        ...settings,
        delayMs: settings.delayMs ?? settings.delayBetweenRequestsMs ?? 1500
      },
      (currentIndex, total, lead) => {
        showStatus(`Generating jingle ${currentIndex} of ${total}: ${lead.businessName || lead.website}`, "info");
      }
    );

    const readyCount = updatedLeads.filter((lead) => lead.jingleLyricsStatus === "Jingle Lyrics Ready").length;
    const failedCount = updatedLeads.filter((lead) => lead.jingleLyricsStatus === "Jingle Lyrics Failed").length;

    await saveLeads(updatedLeads);
    await updateStats();
    await refreshDashboard();

    if (failedCount) {
      showStatus(`Jingle lyrics completed. ${readyCount} leads are ready. Some jingles failed. Existing data was kept.`, "warning");
    } else {
      showStatus(`Jingle lyrics completed. ${readyCount} leads are ready.`, "success");
    }
  } catch (error) {
    console.error(error);
    showStatus(error.message || "Jingle lyrics batch generation failed.", "error");
  } finally {
    setBusy(els.generateAllJingleLyricsBtn, false, "Generate Jingles For All Ready Leads");
  }
}

export async function handleCopyJingleLyrics() {
  const selectedKey = els.leadWorkflowSelect?.value || "";
  let lyrics = els.jingleLyricsOutput?.value?.trim() || "";

  if (!lyrics && selectedKey) {
    const leads = await safeCall(getLeads, []);
    lyrics = findLeadByKey(leads, selectedKey)?.jingleLyrics || "";
  }

  if (!lyrics) {
    showStatus("No jingle lyrics available to copy.", "warning");
    return;
  }

  try {
    await copyToClipboard(lyrics);
    showStatus("Jingle lyrics copied.", "success");
  } catch (error) {
    console.error(error);
    showStatus("Could not copy lyrics. Select the text and copy manually.", "error");
  }
}

export async function renderAudioWorkflowForSelectedLead() {
  if (!els.leadWorkflowSelect) return;

  const selectedKey = els.leadWorkflowSelect.value;
  const leads = await safeCall(getLeads, []);
  const lead = findLeadByKey(leads, selectedKey);

  if (!lead) {
    resetAudioWorkflowDisplay();
    return;
  }

  const workflow = normalizeAudioWorkflowFields(lead);
  const lyrics = lead.jingleLyrics || "";

  if (els.audioJingleLyricsPreview) {
    els.audioJingleLyricsPreview.value = lyrics;
    els.audioJingleLyricsPreview.placeholder = lyrics ? "Jingle lyrics ready for audio generation." : "Generate jingle lyrics first.";
  }

  setInputValue(els.audioStatusSelect, workflow.audioStatus);
  setInputValue(els.mp3FileNote, workflow.mp3FileNote);
  setInputValue(els.wavFileNote, workflow.wavFileNote);
  setInputValue(els.watermarkedPreviewNote, workflow.watermarkedPreviewNote);
  setInputValue(els.finalAudioNote, workflow.finalAudioNote);
  setInputValue(els.watermarkText, workflow.watermarkText);
  setInputValue(els.watermarkRepeatSeconds, workflow.watermarkRepeatSeconds);
  setInputValue(els.audioWorkflowNotes, workflow.audioWorkflowNotes);

  if (!lyrics) {
    updateAudioWorkflowStatusBadge("Generate jingle lyrics first.", "badge-warning");
    return;
  }

  updateAudioWorkflowStatusBadge(workflow.audioStatus, badgeClass(workflow.audioStatus));
}

export async function handleAudioCopyLyrics() {
  const lead = await getSelectedWorkflowLead();
  if (!lead?.jingleLyrics) {
    showStatus("Generate jingle lyrics first.", "warning");
    return;
  }

  try {
    await copyToClipboard(lead.jingleLyrics);
    showStatus("Jingle lyrics copied for audio generation.", "success");
  } catch (error) {
    console.error(error);
    showStatus("Could not copy lyrics. Select the text and copy manually.", "error");
  }
}

export async function openAudioTool(url) {
  if (!url) throw new Error("Audio tool URL is missing.");
  await chrome.tabs.create({ url });
}

export async function handleOpenAiStudio() {
  try {
    await openAudioTool(AUDIO_TOOL_URLS.aiStudio);
    showStatus("AI Studio opened.", "success");
  } catch (error) {
    console.error(error);
    showStatus("Could not open AI Studio.", "error");
  }
}

export async function handleOpenMp3ToWav() {
  try {
    await openAudioTool(AUDIO_TOOL_URLS.mp3ToWav);
    showStatus("MP3 to WAV converter opened.", "success");
  } catch (error) {
    console.error(error);
    showStatus("Could not open MP3 to WAV converter.", "error");
  }
}

export async function handleOpenWatermarkTool() {
  try {
    await openAudioTool(AUDIO_TOOL_URLS.watermarkTool);
    showStatus("Audio Watermark Tool opened.", "success");
  } catch (error) {
    console.error(error);
    showStatus("Could not open Audio Watermark Tool.", "error");
  }
}

export async function handleSaveAudioWorkflow() {
  setBusy(els.saveAudioWorkflowBtn, true, "Saving...");

  try {
    const result = await saveAudioWorkflowForSelectedLead();
    if (!result) return;
    showStatus("Audio workflow saved.", "success");
  } catch (error) {
    console.error(error);
    showStatus(error.message || "Audio workflow save failed.", "error");
  } finally {
    setBusy(els.saveAudioWorkflowBtn, false, "Save Audio Workflow");
  }
}

export async function handleMarkMp3Created() {
  await handleMarkAudioStatus("MP3 Created", "Marked MP3 Created.");
}

export async function handleMarkWavConverted() {
  await handleMarkAudioStatus("WAV Converted", "Marked WAV Converted.");
}

export async function handleMarkWatermarkAdded() {
  await handleMarkAudioStatus("Watermark Added", "Marked Watermark Added.");
}

export async function handleMarkFinalAudioReady() {
  await handleMarkAudioStatus("Final Audio Ready", "Marked Final Audio Ready.");
}

async function handleMarkAudioStatus(audioStatus, successMessage) {
  try {
    const result = await saveAudioWorkflowForSelectedLead({ audioStatus });
    if (!result) return;
    showStatus(successMessage, "success");
  } catch (error) {
    console.error(error);
    showStatus(error.message || "Audio status update failed.", "error");
  }
}

export async function renderPaymentWorkflowForSelectedLead() {
  if (!els.leadWorkflowSelect) return;

  const selectedKey = els.leadWorkflowSelect.value;
  const leads = await safeCall(getLeads, []);
  const lead = findLeadByKey(leads, selectedKey);

  if (!lead) {
    resetPaymentWorkflowDisplay();
    return;
  }

  const workflow = normalizePaymentWorkflowFields(lead);

  setInputValue(els.paymentProductTitle, workflow.paymentProductTitle);
  setInputValue(els.paymentPageDescription, workflow.paymentPageDescription);
  setInputValue(els.paymentPrice, workflow.paymentPrice);
  setInputValue(els.paymentCurrency, workflow.paymentCurrency);
  setInputValue(els.gumroadUrl, workflow.gumroadUrl);
  setInputValue(els.paymentLink, workflow.paymentLink);
  setInputValue(els.paymentNotes, workflow.paymentNotes);
  setInputValue(els.paymentStatusSelect, workflow.paymentStatus);

  if (!lead.businessDescription) {
    updatePaymentWorkflowStatusBadge("Generate business description first.", "badge-warning");
    return;
  }

  if (!lead.jingleLyrics) {
    updatePaymentWorkflowStatusBadge("Generate jingle lyrics first.", "badge-warning");
    return;
  }

  if (lead.audioStatus !== "Final Audio Ready") {
    updatePaymentWorkflowStatusBadge("Final audio is not marked ready yet.", "badge-warning");
    return;
  }

  updatePaymentWorkflowStatusBadge(workflow.paymentStatus, badgeClass(workflow.paymentStatus));
}

export async function handleGeneratePaymentDraft() {
  setBusy(els.generatePaymentDraftBtn, true, "Generating...");
  showStatus("Generating payment draft...", "info");

  try {
    const { selectedKey, leads, lead } = await getSelectedWorkflowLeadContext();
    if (!selectedKey || !lead) {
      showStatus("No selected lead.", "warning");
      return;
    }

    if (!lead.jingleLyrics) {
      showStatus("Generate jingle lyrics first.", "warning");
      return;
    }

    if (lead.audioStatus !== "Final Audio Ready") {
      showStatus("Final audio is not marked ready yet. You can still create a draft, but complete audio first.", "warning");
    }

    const settings = await safeCall(getSettings, {});
    const updatedLead = await generatePaymentDraftForLead(lead, settings);
    const updatedLeads = leads.map((item) => (getLeadKey(item) === selectedKey ? updatedLead : item));

    await saveLeads(updatedLeads);
    await updateStats();
    await refreshDashboard();

    if (els.leadWorkflowSelect) els.leadWorkflowSelect.value = getLeadKey(updatedLead);
    await renderPaymentWorkflowForSelectedLead();
    showStatus("Payment draft generated.", "success");
  } catch (error) {
    console.error(error);
    showStatus(error.message || "Payment draft generation failed.", "error");
  } finally {
    setBusy(els.generatePaymentDraftBtn, false, "Generate Payment Draft");
  }
}

export async function handleCopyPaymentTitle() {
  const title = els.paymentProductTitle?.value?.trim() || "";
  if (!title) {
    showStatus("Payment product title is empty.", "warning");
    return;
  }

  try {
    await copyToClipboard(title);
    showStatus("Product title copied.", "success");
  } catch (error) {
    console.error(error);
    showStatus("Could not copy product title.", "error");
  }
}

export async function handleCopyPaymentDescription() {
  const description = els.paymentPageDescription?.value?.trim() || "";
  if (!description) {
    showStatus("Payment description is empty.", "warning");
    return;
  }

  try {
    await copyToClipboard(description);
    showStatus("Payment description copied.", "success");
  } catch (error) {
    console.error(error);
    showStatus("Could not copy payment description.", "error");
  }
}

export async function handleOpenGumroad() {
  try {
    const url = els.gumroadUrl?.value?.trim() || PAYMENT_TOOL_URLS.gumroad;
    await chrome.tabs.create({ url });
    showStatus("Gumroad opened.", "success");
  } catch (error) {
    console.error(error);
    showStatus("Could not open Gumroad.", "error");
  }
}

export async function handleSavePaymentWorkflow() {
  setBusy(els.savePaymentWorkflowBtn, true, "Saving...");

  try {
    const result = await savePaymentWorkflowForSelectedLead();
    if (!result) return;
    showStatus("Payment workflow saved.", "success");
  } catch (error) {
    console.error(error);
    showStatus(error.message || "Payment workflow save failed.", "error");
  } finally {
    setBusy(els.savePaymentWorkflowBtn, false, "Save Payment Workflow");
  }
}

export async function handleMarkGumroadCreated() {
  try {
    const result = await savePaymentWorkflowForSelectedLead({ paymentStatus: "Gumroad Product Created" });
    if (!result) return;
    showStatus("Marked Gumroad Product Created.", "success");
  } catch (error) {
    console.error(error);
    showStatus(error.message || "Could not mark Gumroad Product Created.", "error");
  }
}

export async function handleMarkPaymentLinkReady() {
  try {
    const result = await savePaymentWorkflowForSelectedLead({ paymentStatus: "Payment Link Ready" });
    if (!result) return;
    showStatus("Payment Link Ready.", "success");
  } catch (error) {
    console.error(error);
    showStatus(error.message || "Payment link is required before marking ready.", "error");
  }
}

export async function handleExportCSV() {
  const leads = await safeCall(getLeads, []);
  if (!leads.length) {
    showStatus("No leads available to export.", "warning");
    return;
  }

  try {
    const result = await exportLeadsToCSV(leads);
    showStatus(`CSV exported successfully: ${result.filename}`, "success");
  } catch (error) {
    console.error(error);
    showStatus(error.message || "CSV export failed.", "error");
  }
}

export async function handleClearData() {
  const confirmed = confirm("Are you sure you want to clear all saved leads?");
  if (!confirmed) return;

  try {
    await clearLeads();
    await refreshDashboard();
    showStatus("Leads cleared successfully.", "success");
  } catch (error) {
    console.error(error);
    showStatus("Failed to clear lead data.", "error");
  }
}

export function openOptionsPage() {
  chrome.runtime.openOptionsPage();
}

async function handleDailyLimitChange() {
  const settings = await safeCall(getSettings, {});
  const dailyLeadLimit = clampNumber(els.dailyLimitInput?.value, 1, 250, settings.dailyLeadLimit || 25);
  await saveSettings({ ...settings, dailyLeadLimit });
  if (els.dailyLimitInput) els.dailyLimitInput.value = dailyLeadLimit;
}

async function handleSourceChange() {
  const settings = await safeCall(getSettings, {});
  const source = els.sourceSelect?.value || "overpass";
  await saveSettings({
    ...settings,
    defaultLeadSource: source,
    preferredLeadSource: source
  });
}

function renderNicheOptions(niches) {
  if (!els.nicheSelect) return;
  const previous = els.nicheSelect.value;
  els.nicheSelect.innerHTML = "";
  if (!niches.length) {
    els.nicheSelect.append(new Option("Upload niches first", ""));
    return;
  }
  niches.forEach((niche) => els.nicheSelect.append(new Option(niche, niche)));
  if (niches.includes(previous)) els.nicheSelect.value = previous;
}

function renderMarketOptions(markets) {
  if (!els.marketSelect) return;
  const previous = els.marketSelect.value;
  els.marketSelect.innerHTML = "";
  if (!markets.length) {
    els.marketSelect.append(new Option("Upload markets first", ""));
    return;
  }
  markets.forEach((market) => els.marketSelect.append(new Option(market.label, JSON.stringify(market))));
  if (previous) els.marketSelect.value = previous;
}

function renderLeadSource(preferredSource) {
  if (!els.sourceSelect) return;
  const validSource = LEAD_SOURCES.some((source) => source.id === preferredSource) ? preferredSource : "overpass";
  els.sourceSelect.value = validSource;
}

export async function handleWorkflowLeadChange() {
  await renderSelectedBusinessDescription();
  await renderSelectedJingleLyrics();
  await renderAudioWorkflowForSelectedLead();
  await renderPaymentWorkflowForSelectedLead();
}

async function handleWorkflowLeadSelection() {
  await handleWorkflowLeadChange();
}

async function renderSelectedBusinessDescription() {
  if (!els.leadWorkflowSelect || !els.businessDescriptionOutput) return;

  const selectedKey = els.leadWorkflowSelect.value;
  const leads = await safeCall(getLeads, []);
  const lead = findLeadByKey(leads, selectedKey);
  els.businessDescriptionOutput.value = lead?.businessDescription || "";
}

async function renderSelectedJingleLyrics() {
  if (!els.leadWorkflowSelect) return;

  const selectedKey = els.leadWorkflowSelect.value;
  const leads = await safeCall(getLeads, []);
  const lead = findLeadByKey(leads, selectedKey);

  if (!lead) {
    resetJingleWorkflowDisplay();
    return;
  }

  if (els.jingleLyricsOutput) {
    els.jingleLyricsOutput.value = lead.jingleLyrics || "";
    els.jingleLyricsOutput.placeholder = lead.businessDescription
      ? "Generate jingle lyrics for this lead."
      : "Generate business description first.";
  }

  setText(els.jingleVoiceType, lead.jingleVoiceType || "-");
  setText(els.jingleVocalStyle, lead.jingleVocalStyle || "-");
  setText(els.jingleInstrumentalCues, lead.jingleInstrumentalCues || "-");
  setText(els.jingleOutro, lead.jingleOutro || "-");
  setText(els.jingleTrimSection, lead.jingleTrimSection || "-");

  const status = lead.jingleLyricsStatus && lead.jingleLyricsStatus !== "Not Started"
    ? lead.jingleLyricsStatus
    : lead.businessDescription
      ? "Not Started"
      : "Business Description Missing";
  updateWorkflowStatusBadge(status);
}

function resetJingleWorkflowDisplay() {
  if (els.jingleLyricsOutput) {
    els.jingleLyricsOutput.value = "";
    els.jingleLyricsOutput.placeholder = "Generate business description first, then create jingle lyrics.";
  }
  setText(els.jingleVoiceType, "-");
  setText(els.jingleVocalStyle, "-");
  setText(els.jingleInstrumentalCues, "-");
  setText(els.jingleOutro, "-");
  setText(els.jingleTrimSection, "-");
  updateWorkflowStatusBadge("Not Started");
}

function updateWorkflowStatusBadge(status = "Not Started") {
  if (!els.jingleWorkflowStatus) return;
  els.jingleWorkflowStatus.textContent = status;
  els.jingleWorkflowStatus.className = `status-pill ${badgeClass(status)}`;
}

function resetAudioWorkflowDisplay() {
  if (els.audioJingleLyricsPreview) {
    els.audioJingleLyricsPreview.value = "";
    els.audioJingleLyricsPreview.placeholder = "Generate jingle lyrics first.";
  }
  setInputValue(els.audioStatusSelect, "Not Started");
  setInputValue(els.mp3FileNote, "");
  setInputValue(els.wavFileNote, "");
  setInputValue(els.watermarkedPreviewNote, "");
  setInputValue(els.finalAudioNote, "");
  setInputValue(els.watermarkText, "Made by Ganesh Sharma");
  setInputValue(els.watermarkRepeatSeconds, 5);
  setInputValue(els.audioWorkflowNotes, "");
  updateAudioWorkflowStatusBadge("Not Started", "badge-new");
}

function updateAudioWorkflowStatusBadge(label = "Not Started", className = "badge-new") {
  if (!els.audioWorkflowStatus) return;
  els.audioWorkflowStatus.textContent = label;
  els.audioWorkflowStatus.className = `status-pill ${className}`;
}

async function getSelectedWorkflowLead() {
  const selectedKey = els.leadWorkflowSelect?.value || "";
  if (!selectedKey) return null;
  const leads = await safeCall(getLeads, []);
  return findLeadByKey(leads, selectedKey);
}

async function getSelectedWorkflowLeadContext() {
  const selectedKey = els.leadWorkflowSelect?.value || "";
  const leads = await safeCall(getLeads, []);
  const lead = findLeadByKey(leads, selectedKey);
  return { selectedKey, leads, lead };
}

function readAudioWorkflowForm(extraData = {}) {
  return validateAudioWorkflowData({
    audioStatus: els.audioStatusSelect?.value || "Not Started",
    aiMusicToolUrl: AUDIO_TOOL_URLS.aiStudio,
    mp3FileNote: els.mp3FileNote?.value || "",
    wavFileNote: els.wavFileNote?.value || "",
    watermarkedPreviewNote: els.watermarkedPreviewNote?.value || "",
    finalAudioNote: els.finalAudioNote?.value || "",
    watermarkText: els.watermarkText?.value || "",
    watermarkRepeatSeconds: els.watermarkRepeatSeconds?.value || "",
    audioWorkflowNotes: els.audioWorkflowNotes?.value || "",
    ...extraData
  });
}

async function saveAudioWorkflowForSelectedLead(extraData = {}) {
  const { selectedKey, leads, lead } = await getSelectedWorkflowLeadContext();

  if (!selectedKey || !lead) {
    showStatus("No selected lead.", "warning");
    return null;
  }

  if (!lead.jingleLyrics) {
    showStatus("Generate jingle lyrics first.", "warning");
    return null;
  }

  const audioData = readAudioWorkflowForm(extraData);
  let updatedLead = updateAudioWorkflowForLead(lead, audioData);

  if (extraData.audioStatus) {
    updatedLead = markAudioStatus(updatedLead, extraData.audioStatus);
  }

  const updatedLeads = leads.map((item) => (getLeadKey(item) === selectedKey ? updatedLead : item));
  await saveLeads(updatedLeads);
  await updateStats();
  await refreshDashboard();

  if (els.leadWorkflowSelect) els.leadWorkflowSelect.value = getLeadKey(updatedLead);
  await renderAudioWorkflowForSelectedLead();
  return updatedLead;
}

function resetPaymentWorkflowDisplay() {
  setInputValue(els.paymentProductTitle, "");
  setInputValue(els.paymentPageDescription, "");
  setInputValue(els.paymentPrice, "49");
  setInputValue(els.paymentCurrency, "USD");
  setInputValue(els.gumroadUrl, PAYMENT_TOOL_URLS.gumroad);
  setInputValue(els.paymentLink, "");
  setInputValue(els.paymentNotes, "");
  setInputValue(els.paymentStatusSelect, "Not Started");
  updatePaymentWorkflowStatusBadge("Not Started", "badge-new");
}

function updatePaymentWorkflowStatusBadge(label = "Not Started", className = "badge-new") {
  if (!els.paymentWorkflowStatus) return;
  els.paymentWorkflowStatus.textContent = label;
  els.paymentWorkflowStatus.className = `status-pill ${className}`;
}

function readPaymentWorkflowForm(extraData = {}) {
  return validatePaymentWorkflowData({
    paymentStatus: els.paymentStatusSelect?.value || "Not Started",
    paymentProductTitle: els.paymentProductTitle?.value || "",
    paymentPageDescription: els.paymentPageDescription?.value || "",
    paymentPrice: els.paymentPrice?.value || "",
    paymentCurrency: els.paymentCurrency?.value || "USD",
    gumroadUrl: els.gumroadUrl?.value || PAYMENT_TOOL_URLS.gumroad,
    paymentLink: els.paymentLink?.value || "",
    paymentNotes: els.paymentNotes?.value || "",
    ...extraData
  });
}

async function savePaymentWorkflowForSelectedLead(extraData = {}) {
  const { selectedKey, leads, lead } = await getSelectedWorkflowLeadContext();

  if (!selectedKey || !lead) {
    showStatus("No selected lead.", "warning");
    return null;
  }

  if (!lead.jingleLyrics) {
    showStatus("Generate jingle lyrics first.", "warning");
    return null;
  }

  const paymentData = readPaymentWorkflowForm(extraData);
  let updatedLead = updatePaymentWorkflowForLead(lead, paymentData);

  if (extraData.paymentStatus) {
    updatedLead = markPaymentStatus(updatedLead, extraData.paymentStatus);
  }

  const updatedLeads = leads.map((item) => (getLeadKey(item) === selectedKey ? updatedLead : item));
  await saveLeads(updatedLeads);
  await updateStats();
  await refreshDashboard();

  if (els.leadWorkflowSelect) els.leadWorkflowSelect.value = getLeadKey(updatedLead);
  await renderPaymentWorkflowForSelectedLead();
  return updatedLead;
}

function textCell(value) {
  const td = document.createElement("td");
  td.textContent = value || "";
  return td;
}

function websiteCell(website) {
  const td = document.createElement("td");
  if (!website) {
    td.textContent = "No Website";
    td.className = "muted-cell";
    return td;
  }

  const link = document.createElement("a");
  link.className = "website-link";
  link.href = normalizeHref(website);
  link.target = "_blank";
  link.rel = "noreferrer";
  link.textContent = compactWebsite(website);
  td.append(link);
  return td;
}

function emailCell(emails = []) {
  const td = document.createElement("td");
  if (!emails.length) {
    td.textContent = "No Email";
    td.className = "muted-cell";
    return td;
  }
  td.textContent = emails.join(", ");
  return td;
}

function statusCell(status = "New") {
  const td = document.createElement("td");
  const badge = document.createElement("span");
  badge.className = `status-pill ${badgeClass(status)}`;
  badge.textContent = normalizeStatusLabel(status);
  td.append(badge);
  return td;
}

function badgeClass(status) {
  const value = String(status || "").toLowerCase();
  if (value.includes("jingle lyrics ready")) return "badge-jingle-ready";
  if (value.includes("final audio ready")) return "badge-audio-ready";
  if (value.includes("payment link ready")) return "badge-payment-ready";
  if (value.includes("gumroad") || value.includes("payment draft")) return "badge-payment-progress";
  if (value.includes("payment failed")) return "badge-failed";
  if (value.includes("watermark") || value.includes("watermarked")) return "badge-watermarked";
  if (value.includes("mp3") || value.includes("wav") || value.includes("lyrics ready")) return "badge-audio-progress";
  if (value.includes("audio workflow failed")) return "badge-failed";
  if (value.includes("generating")) return "badge-info";
  if (value.includes("business description missing")) return "badge-warning";
  if (value.includes("business description")) return "badge-description-ready";
  if (value.includes("validated")) return "badge-validated";
  if (value.includes("email extracted") || value.includes("email found")) return "badge-email-found";
  if (value.includes("website found")) return "badge-website-found";
  if (value.includes("website missing")) return "badge-website-missing";
  if (value.includes("no email")) return "badge-no-email";
  if (value.includes("failed") || value.includes("cors")) return "badge-failed";
  if (value.includes("duplicate")) return "badge-duplicate";
  return "badge-new";
}

function normalizeStatusLabel(status) {
  const value = String(status || "New");
  if (value === "Email Extracted") return "Email Found";
  if (value.includes("CORS")) return "Failed";
  if (value.includes("Duplicate")) return "Duplicate";
  return value;
}

function readSelectedMarket() {
  try {
    return JSON.parse(els.marketSelect?.value || "");
  } catch {
    return null;
  }
}

function findLeadByKey(leads = [], key = "") {
  return (Array.isArray(leads) ? leads : []).find((lead) => getLeadKey(lead) === key) || null;
}

async function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "readonly");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.append(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

async function sendMessageToActiveTab(message) {
  const tab = await getActiveTab();
  if (!tab?.id) return { ok: false, error: "No active tab found." };

  try {
    return await chrome.tabs.sendMessage(tab.id, message);
  } catch {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["content/contentScript.js"]
    });
    return chrome.tabs.sendMessage(tab.id, message);
  }
}

async function sendMessageToTabWithInjection(tabId, message) {
  try {
    return await chrome.tabs.sendMessage(tabId, message);
  } catch {
    try {
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ["content/contentScript.js"]
      });
      return await chrome.tabs.sendMessage(tabId, message);
    } catch (error) {
      return {
        success: false,
        message: error.message?.includes("Cannot access")
          ? "Permission error. Please open Google Maps in a normal tab and try again."
          : "Content script could not be loaded. Please refresh Google Maps and try again.",
        leads: []
      };
    }
  }
}

async function getActiveTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  return tabs[0];
}

function uniqueEmails(emails) {
  return [...new Set((emails || []).map((email) => String(email || "").trim().toLowerCase()).filter(Boolean))];
}

function getEmailExtractionOptions(settings = {}) {
  return {
    delayMs: settings.delayMs ?? settings.delayBetweenRequestsMs ?? 1000,
    useLocalServerFallback: settings.useLocalServerFallback ?? true,
    localServerUrl: settings.localHelperUrl || "http://localhost:8787",
    maxPages: 8
  };
}

function normalizeHref(website) {
  return /^https?:\/\//i.test(website) ? website : `https://${website}`;
}

function compactWebsite(website) {
  try {
    const url = new URL(normalizeHref(website));
    return url.hostname.replace(/^www\./, "");
  } catch {
    return website;
  }
}

function sourceLabel(sourceId) {
  return LEAD_SOURCES.find((source) => source.id === sourceId)?.label || sourceId;
}

function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(number)));
}

function setText(element, value) {
  if (element) element.textContent = String(value);
}

function setInputValue(element, value) {
  if (element) element.value = value == null ? "" : String(value);
}

function setBusy(button, busy, label) {
  if (!button) return;
  button.disabled = busy;
  button.textContent = label;
}

async function safeCall(fn, fallback) {
  try {
    return await fn();
  } catch (error) {
    console.warn(error);
    return fallback;
  }
}

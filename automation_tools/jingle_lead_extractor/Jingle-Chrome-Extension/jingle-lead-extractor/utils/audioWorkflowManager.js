import {
  AUDIO_STATUS,
  AUDIO_TOOL_URLS,
  DEFAULT_WATERMARK_REPEAT_SECONDS,
  DEFAULT_WATERMARK_TEXT
} from "./constants.js";

export function getDefaultAudioWorkflow() {
  return {
    audioStatus: "Not Started",
    aiMusicToolUrl: AUDIO_TOOL_URLS.aiStudio,
    mp3FileNote: "",
    wavFileNote: "",
    watermarkedPreviewNote: "",
    finalAudioNote: "",
    watermarkText: DEFAULT_WATERMARK_TEXT,
    watermarkRepeatSeconds: DEFAULT_WATERMARK_REPEAT_SECONDS,
    audioWorkflowNotes: "",
    audioUpdatedAt: ""
  };
}

export function normalizeAudioWorkflowFields(lead = {}) {
  const defaults = getDefaultAudioWorkflow();
  const audioStatus = AUDIO_STATUS.includes(lead.audioStatus) ? lead.audioStatus : defaults.audioStatus;

  return {
    ...defaults,
    audioStatus,
    aiMusicToolUrl: cleanText(lead.aiMusicToolUrl) || defaults.aiMusicToolUrl,
    mp3FileNote: cleanText(lead.mp3FileNote),
    wavFileNote: cleanText(lead.wavFileNote),
    watermarkedPreviewNote: cleanText(lead.watermarkedPreviewNote),
    finalAudioNote: cleanText(lead.finalAudioNote),
    watermarkText: cleanText(lead.watermarkText) || defaults.watermarkText,
    watermarkRepeatSeconds: normalizeRepeatSeconds(lead.watermarkRepeatSeconds, defaults.watermarkRepeatSeconds),
    audioWorkflowNotes: cleanMultilineText(lead.audioWorkflowNotes),
    audioUpdatedAt: cleanText(lead.audioUpdatedAt)
  };
}

export function updateAudioWorkflowForLead(lead = {}, audioData = {}) {
  const current = normalizeAudioWorkflowFields(lead);
  const validated = validateAudioWorkflowData({
    ...current,
    ...audioData
  });
  const audioStatus = validated.audioStatus;
  const mappedStatus = getLeadStatusFromAudioStatus(audioStatus);
  const now = new Date().toISOString();

  return {
    ...lead,
    ...validated,
    status: mappedStatus || lead.status || (lead.jingleLyrics ? "Jingle Lyrics Ready" : "New"),
    audioUpdatedAt: now,
    updatedAt: now
  };
}

export function markAudioStatus(lead = {}, newAudioStatus) {
  if (!AUDIO_STATUS.includes(newAudioStatus)) {
    throw new Error("Invalid audio status.");
  }

  return updateAudioWorkflowForLead(lead, {
    ...normalizeAudioWorkflowFields(lead),
    audioStatus: newAudioStatus
  });
}

export function getLeadStatusFromAudioStatus(audioStatus) {
  const mapping = {
    "Not Started": "",
    "Lyrics Ready": "Jingle Lyrics Ready",
    "MP3 Created": "MP3 Created",
    "WAV Converted": "WAV Converted",
    "Watermark Added": "Watermarked",
    "Final Audio Ready": "Final Audio Ready",
    "Audio Workflow Failed": "Audio Workflow Failed"
  };

  return mapping[audioStatus] || "";
}

export function validateAudioWorkflowData(audioData = {}) {
  const defaults = getDefaultAudioWorkflow();
  const audioStatus = AUDIO_STATUS.includes(audioData.audioStatus) ? audioData.audioStatus : defaults.audioStatus;
  const watermarkText = cleanText(audioData.watermarkText);
  const watermarkRepeatSeconds = Number(audioData.watermarkRepeatSeconds);

  if (!watermarkText) {
    throw new Error("Watermark text cannot be empty.");
  }

  if (!Number.isFinite(watermarkRepeatSeconds) || watermarkRepeatSeconds < 1 || watermarkRepeatSeconds > 60) {
    throw new Error("Watermark repeat seconds must be between 1 and 60.");
  }

  return {
    audioStatus,
    aiMusicToolUrl: cleanText(audioData.aiMusicToolUrl) || defaults.aiMusicToolUrl,
    mp3FileNote: cleanText(audioData.mp3FileNote),
    wavFileNote: cleanText(audioData.wavFileNote),
    watermarkedPreviewNote: cleanText(audioData.watermarkedPreviewNote),
    finalAudioNote: cleanText(audioData.finalAudioNote),
    watermarkText,
    watermarkRepeatSeconds,
    audioWorkflowNotes: cleanMultilineText(audioData.audioWorkflowNotes),
    audioUpdatedAt: cleanText(audioData.audioUpdatedAt)
  };
}

export function buildAudioWorkflowInstructions(lead = {}) {
  const workflow = normalizeAudioWorkflowFields(lead);
  return [
    `Copy lyrics for ${lead.businessName || "this lead"}.`,
    "Open AI Studio Prompts and generate the MP3 manually.",
    "Convert the MP3 to WAV using the MP3 to WAV converter.",
    `Add watermark "${workflow.watermarkText}".`,
    `Set watermark repeat to every ${workflow.watermarkRepeatSeconds} seconds.`,
    "Save MP3, WAV, watermarked preview, and final audio links or notes in this workflow."
  ].join("\n");
}

function normalizeRepeatSeconds(value, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(60, Math.max(1, Math.round(number)));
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

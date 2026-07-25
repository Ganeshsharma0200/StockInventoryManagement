const GEMINI_MODELS = ["gemini-2.5-flash", "gemini-flash-latest"];
const MAX_RESUME_FILE_BYTES = 4 * 1024 * 1024;
const TEXT_RESUME_EXTENSIONS = [".txt", ".md", ".text"];
const TEXT_RESUME_TYPES = new Set(["text/plain", "text/markdown"]);

const fields = [
  "fullName",
  "email",
  "phone",
  "address",
  "city",
  "state",
  "pincode",
  "linkedin",
  "github",
  "portfolio",
  "education",
  "college",
  "degree",
  "branch",
  "cgpa",
  "passoutYear",
  "experienceMonths",
  "currentCompany",
  "resumeUrl",
  "assignmentLink",
  "noticePeriod",
  "expectedSalary",
  "skills",
  "summary",
  "resumeText",
  "jobPreferences",
  "customAnswers"
];

const fillableProfileKeys = [
  "fullName",
  "email",
  "phone",
  "address",
  "city",
  "state",
  "pincode",
  "linkedin",
  "github",
  "portfolio",
  "education",
  "college",
  "degree",
  "branch",
  "cgpa",
  "passoutYear",
  "experienceMonths",
  "currentCompany",
  "resumeUrl",
  "assignmentLink",
  "noticePeriod",
  "expectedSalary",
  "skills",
  "summary"
];

const statusElement = document.getElementById("status");
const reportElement = document.getElementById("report");
const resumeFileStatusElement = document.getElementById("resumeFileStatus");
const saveButton = document.getElementById("saveBtn");
const extractResumeButton = document.getElementById("extractResumeBtn");
const normalFillButton = document.getElementById("normalFillBtn");
const aiFillButton = document.getElementById("aiFillBtn");
const attachResumeButton = document.getElementById("attachResumeBtn");
const remainingButton = document.getElementById("remainingBtn");
const undoFillButton = document.getElementById("undoFillBtn");
const resumeFileInput = document.getElementById("resumeFile");
const clearResumeFileButton = document.getElementById("clearResumeFileBtn");
const clearResumeTextButton = document.getElementById("clearResumeTextBtn");
const previewPanel = document.getElementById("previewPanel");
const previewList = document.getElementById("previewList");
const confirmFillButton = document.getElementById("confirmFillBtn");
const cancelPreviewButton = document.getElementById("cancelPreviewBtn");

let pendingFillPreview = null;

function getGeminiApiKey() {
  return window.AUTO_FORM_FILLER_CONFIG?.GEMINI_API_KEY || "";
}

function setStatus(message) {
  statusElement.textContent = message;
}

function setBusy(isBusy) {
  saveButton.disabled = isBusy;
  extractResumeButton.disabled = isBusy;
  normalFillButton.disabled = isBusy;
  aiFillButton.disabled = isBusy;
  attachResumeButton.disabled = isBusy;
  remainingButton.disabled = isBusy;
  undoFillButton.disabled = isBusy;
  clearResumeFileButton.disabled = isBusy;
  clearResumeTextButton.disabled = isBusy;
  confirmFillButton.disabled = isBusy || !pendingFillPreview;
  cancelPreviewButton.disabled = isBusy || !pendingFillPreview;
}

function renderReport(lines) {
  reportElement.innerHTML = "";

  if (!lines.length) {
    reportElement.style.display = "none";
    return;
  }

  lines.forEach((line) => {
    const item = document.createElement("div");
    item.textContent = line;
    reportElement.appendChild(item);
  });

  reportElement.style.display = "block";
}

function hidePreview() {
  pendingFillPreview = null;
  previewList.innerHTML = "";
  previewPanel.style.display = "none";
  confirmFillButton.disabled = true;
  cancelPreviewButton.disabled = true;
}

function getMappingValue(mapping, profile) {
  if (mapping.profileKey) return profile[mapping.profileKey] || "";
  return mapping.answer || "";
}

function renderPreviewItem({ label, value, index, checked = true, isResume = false }) {
  const row = document.createElement("label");
  row.className = "preview-item";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = checked;

  if (isResume) {
    checkbox.dataset.previewResume = "true";
  } else {
    checkbox.dataset.previewIndex = String(index);
  }

  const body = document.createElement("div");
  const labelElement = document.createElement("div");
  const valueElement = document.createElement("div");

  labelElement.className = "preview-label";
  valueElement.className = "preview-value";
  labelElement.textContent = label;
  valueElement.textContent = value;

  body.appendChild(labelElement);
  body.appendChild(valueElement);
  row.appendChild(checkbox);
  row.appendChild(body);
  previewList.appendChild(row);
}

async function renderFillPreview({ tabId, profile, webpageFields, result }) {
  const resumeFile = await getStoredResumeFile();
  const fieldsById = new Map(webpageFields.map((field) => [field.fieldId, field]));

  pendingFillPreview = {
    tabId,
    profile,
    mappings: result.mappings,
    needsUserInput: result.needsUserInput,
    fieldsById,
    attachResume: Boolean(resumeFile?.dataUrl)
  };

  previewList.innerHTML = "";

  result.mappings.forEach((mapping, index) => {
    const field = fieldsById.get(mapping.fieldId);
    const source = mapping.profileKey ? mapping.profileKey : "AI answer";
    renderPreviewItem({
      index,
      label: `${getFieldLabel(field)} <- ${source}`,
      value: limitText(getMappingValue(mapping, profile), 180)
    });
  });

  if (resumeFile?.dataUrl) {
    renderPreviewItem({
      isResume: true,
      label: "Resume file upload",
      value: `${resumeFile.name} (${formatBytes(resumeFile.size)})`
    });
  }

  previewPanel.style.display = "block";
  confirmFillButton.disabled = false;
  cancelPreviewButton.disabled = false;
}

function getCheckedPreviewMappings() {
  if (!pendingFillPreview) {
    return {
      mappings: [],
      attachResume: false
    };
  }

  const checkedIndexes = new Set(
    Array.from(previewList.querySelectorAll("[data-preview-index]:checked"))
      .map((checkbox) => Number(checkbox.dataset.previewIndex))
  );
  const attachResume = Boolean(previewList.querySelector("[data-preview-resume='true']:checked"));

  return {
    mappings: pendingFillPreview.mappings.filter((mapping, index) => checkedIndexes.has(index)),
    attachResume
  };
}

function limitText(value, maxLength) {
  const text = String(value || "").trim();
  return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text;
}

function formatBytes(bytes) {
  if (!bytes) return "0 KB";
  if (bytes < 1024 * 1024) return `${Math.ceil(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function looksLikeBinaryText(text) {
  const value = String(text || "");
  const replacementCount = (value.match(/\uFFFD/g) || []).length;
  const controlCount = (value.match(/[\x00-\x08\x0E-\x1F]/g) || []).length;

  return value.startsWith("%PDF") || replacementCount > 5 || controlCount > 5;
}

function isTextResumeFile(file) {
  const lowerName = file.name.toLowerCase();
  return TEXT_RESUME_TYPES.has(file.type) || TEXT_RESUME_EXTENSIONS.some((extension) => lowerName.endsWith(extension));
}

function getElementValue(field) {
  const element = document.getElementById(field);
  return element ? element.value.trim() : "";
}

function getProfileFromForm() {
  return fields.reduce((profile, field) => {
    profile[field] = getElementValue(field);
    return profile;
  }, {});
}

function getFillProfile(profile) {
  return fillableProfileKeys.reduce((safeProfile, key) => {
    safeProfile[key] = profile[key] || "";
    return safeProfile;
  }, {});
}

function getStoredProfile() {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get(["profile"], (result) => {
      const error = chrome.runtime.lastError;
      if (error) {
        reject(new Error(error.message));
        return;
      }

      resolve(result.profile || {});
    });
  });
}

function setStoredProfile(profile) {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set({ profile }, () => {
      const error = chrome.runtime.lastError;
      if (error) {
        reject(new Error(error.message));
        return;
      }

      resolve();
    });
  });
}

function getStoredResumeFile() {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get(["resumeFile"], (result) => {
      const error = chrome.runtime.lastError;
      if (error) {
        reject(new Error(error.message));
        return;
      }

      resolve(result.resumeFile || null);
    });
  });
}

function setStoredResumeFile(resumeFile) {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set({ resumeFile }, () => {
      const error = chrome.runtime.lastError;
      if (error) {
        reject(new Error(error.message));
        return;
      }

      resolve();
    });
  });
}

function removeStoredResumeFile() {
  return new Promise((resolve, reject) => {
    chrome.storage.local.remove(["resumeFile"], () => {
      const error = chrome.runtime.lastError;
      if (error) {
        reject(new Error(error.message));
        return;
      }

      resolve();
    });
  });
}

function updateResumeFileStatus(resumeFile) {
  if (!resumeFile) {
    resumeFileStatusElement.textContent = "No resume file saved";
    return;
  }

  resumeFileStatusElement.textContent = `${resumeFile.name} saved (${formatBytes(resumeFile.size)})`;
}

async function loadProfile() {
  const profile = await getStoredProfile();

  if (looksLikeBinaryText(profile.resumeText)) {
    profile.resumeText = "";
    await setStoredProfile(profile);
    setStatus("Binary resume text removed. Resume file alag se select karo.");
  }

  fields.forEach((field) => {
    const element = document.getElementById(field);
    if (element) element.value = profile[field] || "";
  });

  updateResumeFileStatus(await getStoredResumeFile());
}

function getActiveTab() {
  return new Promise((resolve, reject) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const error = chrome.runtime.lastError;
      if (error) {
        reject(new Error(error.message));
        return;
      }

      if (!tabs[0]?.id) {
        reject(new Error("Active tab nahi mila."));
        return;
      }

      resolve(tabs[0]);
    });
  });
}

function isMissingReceiverError(error) {
  return String(error?.message || "").includes("Receiving end does not exist");
}

function getUnsupportedPageMessage(error) {
  const message = String(error?.message || "");

  if (
    message.includes("Cannot access") ||
    message.includes("The extensions gallery cannot be scripted") ||
    message.includes("chrome://")
  ) {
    return "Is page par extension nahi chal sakta. Normal website form open karo, jaise https:// page.";
  }

  return `Content script load nahi hua: ${message}`;
}

function injectContentScript(tabId) {
  return new Promise((resolve, reject) => {
    chrome.scripting.executeScript(
      {
        target: { tabId },
        func: () => Boolean(window.__AUTO_FORM_FILLER_READY__)
      },
      (results) => {
        const checkError = chrome.runtime.lastError;
        if (checkError) {
          reject(new Error(getUnsupportedPageMessage(checkError)));
          return;
        }

        if (results?.[0]?.result) {
          resolve();
          return;
        }

        chrome.scripting.executeScript(
          {
            target: { tabId },
            files: ["content.js"]
          },
          () => {
            const injectError = chrome.runtime.lastError;
            if (injectError) {
              reject(new Error(getUnsupportedPageMessage(injectError)));
              return;
            }

            resolve();
          }
        );
      }
    );
  });
}

function sendRawTabMessage(tabId, message) {
  return new Promise((resolve, reject) => {
    chrome.tabs.sendMessage(tabId, message, (response) => {
      const error = chrome.runtime.lastError;
      if (error) {
        reject(new Error(error.message));
        return;
      }

      resolve(response);
    });
  });
}

async function sendTabMessage(tabId, message) {
  try {
    return await sendRawTabMessage(tabId, message);
  } catch (error) {
    if (!isMissingReceiverError(error)) throw error;

    await injectContentScript(tabId);
    return sendRawTabMessage(tabId, message);
  }
}

async function saveProfile() {
  try {
    await setStoredProfile(getProfileFromForm());
    setStatus("Profile saved successfully.");
  } catch (error) {
    setStatus(`Save failed: ${error.message}`);
  }
}

function buildProfileSummary(profile) {
  return fillableProfileKeys
    .filter((key) => Boolean(profile[key]))
    .map((key) => ({
      key,
      hasValue: true
    }));
}

function buildCandidateContext(profile) {
  return {
    exactSavedFields: getFillProfile(profile),
    resumeText: limitText(profile.resumeText, 9000),
    jobPreferences: limitText(profile.jobPreferences, 2500),
    customAnswers: limitText(profile.customAnswers, 3500)
  };
}

function buildResumeExtractionPrompt(profile) {
  return `
You are a precise resume parser for a job autofill extension.

Task:
Extract profile values from the user's resume text and extra notes.

Return ONLY valid JSON in this exact shape:
{
  "profile": {
    "fullName": "",
    "email": "",
    "phone": "",
    "address": "",
    "city": "",
    "state": "",
    "pincode": "",
    "linkedin": "",
    "github": "",
    "portfolio": "",
    "education": "",
    "college": "",
    "degree": "",
    "branch": "",
    "cgpa": "",
    "passoutYear": "",
    "experienceMonths": "",
    "currentCompany": "",
    "resumeUrl": "",
    "assignmentLink": "",
    "noticePeriod": "",
    "expectedSalary": "",
    "skills": "",
    "summary": ""
  }
}

Rules:
1. Extract only values clearly present in resumeText, jobPreferences, customAnswers, or existing profile.
2. Do not invent salary, notice period, pass-out year, legal status, or personal identity answers.
3. If experience is written as years, convert to months. Example: 1 year = 12, 2.5 years = 30.
4. If dates are clearly present, estimate total professional experience in months; otherwise leave experienceMonths empty.
5. Resume URL and assignmentLink must be actual URLs from the input, not file names.
6. Keep skills comma-separated.
7. Keep summary to 2 concise sentences.

Existing profile:
${JSON.stringify(getFillProfile(profile), null, 2)}

Resume text:
${limitText(profile.resumeText, 12000)}

Job preferences:
${limitText(profile.jobPreferences, 3000)}

Custom answers:
${limitText(profile.customAnswers, 3000)}
`;
}

function buildGeminiPrompt(profile, webpageFields) {
  return `
You are a careful job-application form filling assistant.

Task:
Match webpage fields to saved profile values, or write short answers from the user's resume/custom answers.

Return ONLY valid JSON in this exact shape:
{
  "mappings": [
    {
      "fieldId": "0",
      "profileKey": "email"
    },
    {
      "fieldId": "1",
      "answer": "Generated answer from resume or custom answers"
    }
  ],
  "needsUserInput": [
    {
      "fieldId": "2",
      "question": "Expected salary",
      "reason": "Not present in saved profile"
    }
  ]
}

Rules:
1. Never fill password, OTP, captcha, card, CVV, payment, security, SSN, national ID, or file upload fields.
2. Prefer profileKey when the field asks for a saved exact value.
3. Use "answer" only when the answer is clearly supported by resumeText, jobPreferences, or customAnswers.
4. Do not invent salary, notice period, work authorization, relocation, disability, gender, race, veteran status, sponsorship, or legal/identity answers.
5. If unsure, skip the field and add it to needsUserInput.
6. Keep normal text input answers under 120 characters.
7. Textarea answers can be 2-5 concise sentences.
8. For select fields, choose an answer that matches one of the provided options when possible.
9. Choose only these profileKey values: ${fillableProfileKeys.join(", ")}.

Profile keys that currently have saved values:
${JSON.stringify(buildProfileSummary(profile), null, 2)}

Candidate context:
${JSON.stringify(buildCandidateContext(profile), null, 2)}

Webpage fields:
${JSON.stringify(webpageFields, null, 2)}
`;
}

function cleanGeminiJson(text) {
  return text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
}

function sanitizeNeedsUserInput(result, webpageFields) {
  const fieldById = new Map(webpageFields.map((field) => [field.fieldId, field]));
  const items = Array.isArray(result?.needsUserInput) ? result.needsUserInput : [];

  return items
    .map((item) => {
      const fieldId = String(item?.fieldId || "");
      const field = fieldById.get(fieldId);
      if (!field) return null;

      return {
        fieldId,
        question: limitText(item.question || getFieldLabel(field), 120),
        reason: limitText(item.reason || "Needs your input", 120)
      };
    })
    .filter(Boolean)
    .slice(0, 10);
}

function sanitizeMappings(result, profile, webpageFields) {
  const validFieldIds = new Set(webpageFields.map((field) => field.fieldId));
  const validProfileKeys = new Set(fillableProfileKeys.filter((key) => Boolean(profile[key])));
  const mappings = Array.isArray(result?.mappings) ? result.mappings : [];
  const usedFieldIds = new Set();

  return mappings
    .map((item) => {
      const fieldId = String(item?.fieldId || "");
      const profileKey = String(item?.profileKey || "");
      const answer = String(item?.answer || "").trim();

      if (!validFieldIds.has(fieldId) || usedFieldIds.has(fieldId)) return null;
      usedFieldIds.add(fieldId);

      if (profileKey && validProfileKeys.has(profileKey)) {
        return {
          fieldId,
          profileKey
        };
      }

      if (answer) {
        return {
          fieldId,
          answer: limitText(answer, 1200)
        };
      }

      return null;
    })
    .filter(Boolean);
}

function sanitizeExtractedProfile(result) {
  const profile = result?.profile || {};

  return fillableProfileKeys.reduce((cleanProfile, key) => {
    cleanProfile[key] = limitText(profile[key], key === "summary" ? 700 : 300);
    return cleanProfile;
  }, {});
}

function applyExtractedProfileToForm(extractedProfile) {
  let filledCount = 0;

  fillableProfileKeys.forEach((key) => {
    const element = document.getElementById(key);
    const value = extractedProfile[key];

    if (element && value && !element.value.trim()) {
      element.value = value;
      filledCount += 1;
    }
  });

  return filledCount;
}

async function callGeminiPrompt(model, prompt, apiKey) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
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
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status} (${model})`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  return JSON.parse(cleanGeminiJson(text));
}

async function callGeminiModel(model, profile, webpageFields, apiKey) {
  return callGeminiPrompt(model, buildGeminiPrompt(profile, webpageFields), apiKey);
}

async function askGeminiForMapping(profile, webpageFields, apiKey) {
  let parsed = null;
  let lastError = null;

  for (const model of GEMINI_MODELS) {
    try {
      parsed = await callGeminiModel(model, profile, webpageFields, apiKey);
      break;
    } catch (error) {
      lastError = error;
      if (!String(error.message).includes("404")) throw error;
    }
  }

  if (!parsed) {
    throw lastError || new Error("Gemini API error");
  }

  return {
    mappings: sanitizeMappings(parsed, profile, webpageFields),
    needsUserInput: sanitizeNeedsUserInput(parsed, webpageFields)
  };
}

async function askGeminiForResumeExtraction(profile, apiKey) {
  let parsed = null;
  let lastError = null;
  const prompt = buildResumeExtractionPrompt(profile);

  for (const model of GEMINI_MODELS) {
    try {
      parsed = await callGeminiPrompt(model, prompt, apiKey);
      break;
    } catch (error) {
      lastError = error;
      if (!String(error.message).includes("404")) throw error;
    }
  }

  if (!parsed) {
    throw lastError || new Error("Gemini API error");
  }

  return sanitizeExtractedProfile(parsed);
}

function getFieldLabel(field) {
  if (!field) return "Field";

  return limitText(
    field.label ||
      field.placeholder ||
      field.name ||
      field.id ||
      field.nearbyText ||
      `Field ${field.fieldId}`,
    90
  );
}

function buildRemainingReport(fieldResponse, needsUserInput = []) {
  const fields = fieldResponse?.fields || [];
  const manualFields = fieldResponse?.manualFields || [];
  const remainingFields = fields.filter((field) => field.isEmpty).slice(0, 8);
  const lines = [];

  needsUserInput.forEach((item) => {
    lines.push(`Need input: ${item.question} (${item.reason})`);
  });

  remainingFields.forEach((field) => {
    lines.push(`Still empty: ${getFieldLabel(field)}`);
  });

  manualFields.slice(0, 4).forEach((field) => {
    lines.push(`Manual upload needed: ${getFieldLabel(field)}`);
  });

  return lines;
}

async function getPageFields(tabId) {
  return sendTabMessage(tabId, {
    action: "GET_FIELDS"
  });
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Resume file read nahi ho paayi."));
    reader.readAsDataURL(file);
  });
}

function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Resume text read nahi ho paaya."));
    reader.readAsText(file);
  });
}

async function attachResumeFileToTab(tabId, appendUndo = false) {
  const resumeFile = await getStoredResumeFile();

  if (!resumeFile?.dataUrl) {
    return {
      attachedCount: 0,
      message: "No resume file saved."
    };
  }

  return sendTabMessage(tabId, {
    action: "ATTACH_RESUME_FILE",
    resumeFile,
    appendUndo
  });
}

async function attachResumeFileToCurrentPage() {
  setBusy(true);
  setStatus("Resume file attach kar raha hoon...");
  renderReport([]);

  try {
    const tab = await getActiveTab();
    const response = await attachResumeFileToTab(tab.id);

    setStatus(response?.message || "Resume attach completed.");
  } catch (error) {
    setStatus(`Resume attach failed: ${error.message}`);
  } finally {
    setBusy(false);
  }
}

async function extractResumeProfile() {
  setBusy(true);
  setStatus("Resume se profile fields extract kar raha hoon...");
  renderReport([]);

  try {
    const profile = getProfileFromForm();
    const apiKey = getGeminiApiKey();

    if (!apiKey) {
      setStatus(".env me GEMINI_API_KEY add karke build-config script run karo.");
      return;
    }

    if (!profile.resumeText && !profile.jobPreferences && !profile.customAnswers) {
      setStatus("Pehle resume text paste/import karo.");
      return;
    }

    const extractedProfile = await askGeminiForResumeExtraction(profile, apiKey);
    const filledCount = applyExtractedProfileToForm(extractedProfile);
    const updatedProfile = getProfileFromForm();

    await setStoredProfile(updatedProfile);
    setStatus(`${filledCount} profile field(s) resume se filled. Ab AI Resume Fill try karo.`);
  } catch (error) {
    setStatus(`Resume extract failed: ${error.message}`);
  } finally {
    setBusy(false);
  }
}

async function normalFill() {
  setBusy(true);
  setStatus("Normal fill chal raha hai...");
  renderReport([]);

  try {
    const profile = getProfileFromForm();
    await setStoredProfile(profile);

    const tab = await getActiveTab();
    const response = await sendTabMessage(tab.id, {
      action: "NORMAL_FILL",
      profile: getFillProfile(profile)
    });
    const resumeResponse = await attachResumeFileToTab(tab.id, true);

    setStatus(`${response?.message || "Normal Fill completed."} ${resumeResponse?.message || ""}`.trim());
  } catch (error) {
    setStatus(`Fill failed: ${error.message}`);
  } finally {
    setBusy(false);
  }
}

async function aiSmartFill() {
  setBusy(true);
  setStatus("Page fields read kar raha hoon...");
  renderReport([]);
  hidePreview();

  try {
    const profile = getProfileFromForm();
    await setStoredProfile(profile);
    const apiKey = getGeminiApiKey();

    if (!apiKey) {
      setStatus(".env me GEMINI_API_KEY add karke build-config script run karo.");
      return;
    }

    const tab = await getActiveTab();
    const fieldResponse = await getPageFields(tab.id);
    const webpageFields = fieldResponse?.fields || [];

    if (!webpageFields.length) {
      setStatus("No fillable fields found.");
      renderReport(buildRemainingReport(fieldResponse));
      return;
    }

    setStatus("Gemini resume ke hisaab se fields decide kar raha hai...");
    const result = await askGeminiForMapping(profile, webpageFields, apiKey);

    if (!result.mappings.length) {
      setStatus("Gemini ko confident mapping nahi mili.");
      renderReport(buildRemainingReport(fieldResponse, result.needsUserInput));
      return;
    }

    await renderFillPreview({
      tabId: tab.id,
      profile: getFillProfile(profile),
      webpageFields,
      result
    });

    setStatus(`${result.mappings.length} item(s) ready. Preview check karo, phir Confirm Fill.`);
    renderReport(result.needsUserInput.map((item) => `Need input: ${item.question} (${item.reason})`));
  } catch (error) {
    setStatus(`AI fill failed: ${error.message}`);
  } finally {
    setBusy(false);
  }
}

async function confirmAiFill() {
  if (!pendingFillPreview) {
    setStatus("Preview ready nahi hai.");
    return;
  }

  setBusy(true);
  setStatus("Selected preview fields fill kar raha hoon...");

  try {
    const { mappings, attachResume } = getCheckedPreviewMappings();

    if (!mappings.length && !attachResume) {
      setStatus("Koi preview item selected nahi hai.");
      return;
    }

    let fillResponse = { message: "No text fields selected." };

    if (mappings.length) {
      fillResponse = await sendTabMessage(pendingFillPreview.tabId, {
        action: "APPLY_AI_MAPPINGS",
        profile: pendingFillPreview.profile,
        mappings
      });
    }

    let resumeResponse = { message: "" };
    if (attachResume) {
      resumeResponse = await attachResumeFileToTab(pendingFillPreview.tabId, mappings.length > 0);
    }

    const afterFillFields = await getPageFields(pendingFillPreview.tabId);
    const needsUserInput = pendingFillPreview.needsUserInput || [];

    setStatus(`${fillResponse?.message || "Fill completed."} ${resumeResponse?.message || ""}`.trim());
    renderReport(buildRemainingReport(afterFillFields, needsUserInput));
    hidePreview();
  } catch (error) {
    setStatus(`Confirm fill failed: ${error.message}`);
  } finally {
    setBusy(false);
  }
}

async function undoLastFill() {
  setBusy(true);
  setStatus("Last fill undo kar raha hoon...");
  renderReport([]);
  hidePreview();

  try {
    const tab = await getActiveTab();
    const response = await sendTabMessage(tab.id, {
      action: "UNDO_LAST_FILL"
    });

    setStatus(response?.message || "Undo completed.");
  } catch (error) {
    setStatus(`Undo failed: ${error.message}`);
  } finally {
    setBusy(false);
  }
}

async function checkRemainingFields() {
  setBusy(true);
  setStatus("Remaining fields check kar raha hoon...");

  try {
    const tab = await getActiveTab();
    const fieldResponse = await getPageFields(tab.id);
    const report = buildRemainingReport(fieldResponse);

    renderReport(report.length ? report : ["All visible safe fields look filled."]);
    setStatus("Remaining field check completed.");
  } catch (error) {
    setStatus(`Check failed: ${error.message}`);
  } finally {
    setBusy(false);
  }
}

async function importResumeFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  if (file.size > MAX_RESUME_FILE_BYTES) {
    setStatus(`Resume file too large hai. Max ${formatBytes(MAX_RESUME_FILE_BYTES)} allowed.`);
    resumeFileInput.value = "";
    return;
  }

  setBusy(true);
  setStatus("Resume file save kar raha hoon...");

  try {
    const dataUrl = await readFileAsDataUrl(file);
    const resumeFile = {
      name: file.name,
      type: file.type || "application/octet-stream",
      size: file.size,
      lastModified: file.lastModified,
      dataUrl
    };

    await setStoredResumeFile(resumeFile);
    updateResumeFileStatus(resumeFile);

    const resumeTextElement = document.getElementById("resumeText");
    const canImportText = isTextResumeFile(file);

    if (canImportText) {
      const text = (await readFileAsText(file)).trim();
      if (text && !looksLikeBinaryText(text)) {
        resumeTextElement.value = text;
        await setStoredProfile(getProfileFromForm());
        setStatus("Resume file saved and text imported.");
        return;
      }
    }

    if (looksLikeBinaryText(resumeTextElement.value)) {
      resumeTextElement.value = "";
      await setStoredProfile(getProfileFromForm());
    }

    setStatus("Resume file saved for upload. AI extraction ke liye resume text paste karo.");
  } catch (error) {
    setStatus(`Resume file save failed: ${error.message}`);
  } finally {
    setBusy(false);
  }
}

async function clearResumeText() {
  const resumeTextElement = document.getElementById("resumeText");
  resumeTextElement.value = "";
  await setStoredProfile(getProfileFromForm());
  setStatus("Resume text cleared.");
}

async function clearResumeFile() {
  await removeStoredResumeFile();
  resumeFileInput.value = "";
  updateResumeFileStatus(null);
  setStatus("Resume file cleared.");
}

document.addEventListener("DOMContentLoaded", () => {
  loadProfile().catch((error) => {
    setStatus(`Load failed: ${error.message}`);
  });
});

saveButton.addEventListener("click", saveProfile);
extractResumeButton.addEventListener("click", extractResumeProfile);
normalFillButton.addEventListener("click", normalFill);
aiFillButton.addEventListener("click", aiSmartFill);
attachResumeButton.addEventListener("click", attachResumeFileToCurrentPage);
remainingButton.addEventListener("click", checkRemainingFields);
undoFillButton.addEventListener("click", undoLastFill);
confirmFillButton.addEventListener("click", confirmAiFill);
cancelPreviewButton.addEventListener("click", () => {
  hidePreview();
  setStatus("Preview cancelled.");
});
resumeFileInput.addEventListener("change", importResumeFile);
clearResumeTextButton.addEventListener("click", () => {
  clearResumeText().catch((error) => setStatus(`Clear failed: ${error.message}`));
});
clearResumeFileButton.addEventListener("click", () => {
  clearResumeFile().catch((error) => setStatus(`Clear failed: ${error.message}`));
});

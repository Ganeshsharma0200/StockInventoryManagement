const BLOCKED_FIELD_TYPES = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "hidden",
  "image",
  "password",
  "radio",
  "range",
  "reset",
  "submit"
]);

const FILLABLE_SELECTOR = "input, textarea, select";
window.__AUTO_FORM_FILLER_READY__ = true;

let currentFillChanges = null;
let lastFillChanges = [];

function normalizeText(value) {
  return String(value || "").replace(/\s+/g, " ").trim().toLowerCase();
}

function getNearestText(input) {
  const container = input.closest("label, div, p, li, td, th, section, fieldset");
  return container ? container.innerText : "";
}

function getLabelText(input) {
  const directLabels = input.labels ? Array.from(input.labels).map((label) => label.innerText) : [];
  const ariaLabelledBy = input.getAttribute("aria-labelledby");
  const ariaLabelledText = ariaLabelledBy
    ? ariaLabelledBy
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.innerText || "")
      .join(" ")
    : "";

  return [...directLabels, ariaLabelledText].join(" ");
}

function getFieldText(input) {
  return [
    input.name,
    input.id,
    input.placeholder,
    input.autocomplete,
    input.getAttribute("aria-label"),
    input.getAttribute("title"),
    getLabelText(input)
  ].join(" ");
}

function isUnsafeField(input) {
  const type = normalizeText(input.type);
  if (BLOCKED_FIELD_TYPES.has(type)) return true;

  const text = normalizeText(getFieldText(input));

  const blockedPatterns = [
    /\bpassword\b/,
    /\botp\b/,
    /\bone[-\s]*time\b/,
    /\bverification\s*code\b/,
    /\bauthentication\s*code\b/,
    /\bcaptcha\b/,
    /\bcvv\b/,
    /\bcvc\b/,
    /\bcard\s*(number|holder|expiry|expiration)?\b/,
    /\bcredit\b/,
    /\bdebit\b/,
    /\bpayment\b/,
    /\bsecurity\s*(code|question|answer|pin)?\b/,
    /\batm\s*pin\b/,
    /\btransaction\s*pin\b/,
    /\bssn\b/,
    /\bsocial\s*security\b/
  ];

  return blockedPatterns.some((pattern) => pattern.test(text));
}

function isVisibleAndEditable(element) {
  const rect = element.getBoundingClientRect();
  const style = window.getComputedStyle(element);

  return (
    rect.width > 0 &&
    rect.height > 0 &&
    style.visibility !== "hidden" &&
    style.display !== "none" &&
    !element.disabled &&
    !element.readOnly &&
    !isUnsafeField(element)
  );
}

function isVisibleElement(element) {
  const rect = element.getBoundingClientRect();
  const style = window.getComputedStyle(element);

  return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none";
}

function getFileInputs() {
  return queryElementsDeep("input[type='file']").filter((element) => !element.disabled);
}

function queryElementsDeep(selector, root = document) {
  const results = [];

  try {
    results.push(...Array.from(root.querySelectorAll(selector)));

    Array.from(root.querySelectorAll("*")).forEach((element) => {
      if (element.shadowRoot) {
        results.push(...queryElementsDeep(selector, element.shadowRoot));
      }
    });
  } catch (error) {
    console.warn("Deep query failed", error);
  }

  return results;
}

function hasMeaningfulValue(element) {
  if (element instanceof HTMLSelectElement) {
    const selectedOption = element.options[element.selectedIndex];
    const selectedText = normalizeText(selectedOption?.text || "");
    const selectedValue = normalizeText(element.value);

    return Boolean(selectedValue) && !["select", "choose", "please select"].some((word) => selectedText.includes(word));
  }

  return Boolean(String(element.value || "").trim());
}

function beginFillSession() {
  currentFillChanges = [];
}

function finishFillSession(appendUndo = false) {
  const changes = currentFillChanges || [];
  lastFillChanges = appendUndo ? [...lastFillChanges, ...changes] : changes;
  currentFillChanges = null;
}

function recordValueChange(element) {
  if (!currentFillChanges) return;

  const alreadyRecorded = currentFillChanges.some((change) => change.element === element);
  if (alreadyRecorded) return;

  currentFillChanges.push({
    kind: "value",
    element,
    previousValue: element.value
  });
}

function recordFileChange(element) {
  if (!currentFillChanges) return;

  const alreadyRecorded = currentFillChanges.some((change) => change.element === element);
  if (alreadyRecorded) return;

  currentFillChanges.push({
    kind: "file",
    element,
    previousFiles: Array.from(element.files || [])
  });
}

function restoreFileInput(element, files) {
  try {
    const transfer = new DataTransfer();
    files.forEach((file) => transfer.items.add(file));
    element.files = transfer.files;
  } catch (error) {
    element.value = "";
  }
}

function undoLastFill() {
  let restoredCount = 0;

  [...lastFillChanges].reverse().forEach((change) => {
    if (!change.element || !document.contains(change.element)) return;

    if (change.kind === "value") {
      setNativeValue(change.element, change.previousValue || "");
    } else if (change.kind === "file") {
      restoreFileInput(change.element, change.previousFiles || []);
    }

    change.element.dispatchEvent(new Event("input", { bubbles: true }));
    change.element.dispatchEvent(new Event("change", { bubbles: true }));
    restoredCount += 1;
  });

  lastFillChanges = [];
  return restoredCount;
}

function setNativeValue(element, value) {
  const prototype =
    element instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : element instanceof HTMLSelectElement
        ? HTMLSelectElement.prototype
        : HTMLInputElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(prototype, "value");

  if (descriptor?.set) {
    descriptor.set.call(element, value);
  } else {
    element.value = value;
  }
}

function resolveSelectValue(select, value) {
  const normalizedValue = normalizeText(value);
  const options = Array.from(select.options);

  const exactOption = options.find((option) => {
    return normalizeText(option.value) === normalizedValue || normalizeText(option.text) === normalizedValue;
  });

  if (exactOption) return exactOption.value;

  const partialOption = options.find((option) => {
    const optionValue = normalizeText(option.value);
    const optionText = normalizeText(option.text);
    return optionValue.includes(normalizedValue) || optionText.includes(normalizedValue);
  });

  return partialOption ? partialOption.value : "";
}

function setValue(input, value, options = {}) {
  if (!input || !value || !isVisibleAndEditable(input)) return false;
  if (!options.overwrite && hasMeaningfulValue(input)) return false;

  let nextValue = String(value).trim();

  if (input instanceof HTMLSelectElement) {
    nextValue = resolveSelectValue(input, nextValue);
    if (!nextValue) return false;
  }

  if (input.value === nextValue) return false;

  input.focus();
  recordValueChange(input);
  setNativeValue(input, nextValue);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
  input.blur();

  return true;
}

function getFillableElements() {
  return queryElementsDeep(FILLABLE_SELECTOR).filter(isVisibleAndEditable);
}

function getVisibleFields() {
  return getFillableElements().map((element, index) => {
    const fieldId = String(index);
    element.dataset.autoFormFillerFieldId = fieldId;

    return {
      fieldId,
      tag: element.tagName.toLowerCase(),
      type: element.type || "",
      name: element.name || "",
      id: element.id || "",
      placeholder: element.placeholder || "",
      autocomplete: element.autocomplete || "",
      maxLength: element.maxLength > 0 ? element.maxLength : null,
      inputMode: element.inputMode || "",
      label: getLabelText(element),
      nearbyText: getNearestText(element).slice(0, 250),
      isEmpty: !hasMeaningfulValue(element),
      options: element instanceof HTMLSelectElement
        ? Array.from(element.options).slice(0, 25).map((option) => option.text || option.value)
        : []
    };
  });
}

function getManualFields() {
  return getFileInputs()
    .map((element, index) => ({
      fieldId: `manual-${index}`,
      tag: element.tagName.toLowerCase(),
      type: element.type || "",
      name: element.name || "",
      id: element.id || "",
      placeholder: element.placeholder || "",
      accept: element.accept || "",
      label: getLabelText(element),
      nearbyText: getNearestText(element).slice(0, 250),
      isVisible: isVisibleElement(element),
      isEmpty: !hasMeaningfulValue(element)
    }));
}

function getFileFieldScore(input) {
  const text = normalizeText([getFieldText(input), getNearestText(input), input.accept].join(" "));
  let score = 0;

  if (matchesAny(text, [/\bresume\b/, /\bcv\b/, /\bcurriculum\s*vitae\b/])) score += 5;
  if (matchesAny(text, [/\bupload\b/, /\battach\b/, /\bfile\b/, /\bdocument\b/])) score += 2;
  if (matchesAny(text, [/\bcover\s*letter\b/, /\bassignment\b/, /\bphoto\b/, /\bimage\b/, /\bportfolio\b/])) score -= 4;

  return score;
}

function dataUrlToFile(resumeFile) {
  const [metadata, base64] = String(resumeFile.dataUrl || "").split(",");
  const mimeMatch = metadata.match(/data:(.*?);base64/i);
  const mimeType = resumeFile.type || mimeMatch?.[1] || "application/octet-stream";
  const binary = atob(base64 || "");
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return new File([bytes], resumeFile.name || "resume", {
    type: mimeType,
    lastModified: resumeFile.lastModified || Date.now()
  });
}

function fileMatchesAccept(input, file) {
  const accept = String(input.accept || "").trim();
  if (!accept) return true;

  const fileName = file.name.toLowerCase();
  const fileType = file.type.toLowerCase();

  return accept
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
    .some((item) => {
      if (item.startsWith(".")) return fileName.endsWith(item);
      if (item.endsWith("/*")) return fileType.startsWith(item.slice(0, -1));
      return fileType === item;
    });
}

function setFileInput(input, file) {
  try {
    const transfer = new DataTransfer();
    transfer.items.add(file);

    recordFileChange(input);
    input.files = transfer.files;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));

    const dropTarget = input.closest("label, form, div, section") || input.parentElement;
    if (dropTarget && typeof DragEvent === "function") {
      dropTarget.dispatchEvent(new DragEvent("drop", {
        bubbles: true,
        cancelable: true,
        dataTransfer: transfer
      }));
    }

    return true;
  } catch (error) {
    console.error("Resume attach failed", error);
    return false;
  }
}

function attachResumeFile(resumeFile) {
  const file = dataUrlToFile(resumeFile);
  const inputs = getFileInputs().filter((input) => fileMatchesAccept(input, file));

  if (!inputs.length) {
    return {
      attachedCount: 0,
      message: "No matching resume file input found."
    };
  }

  const scoredInputs = inputs
    .map((input) => ({
      input,
      score: getFileFieldScore(input)
    }))
    .sort((a, b) => b.score - a.score);

  const best = scoredInputs[0];

  if (inputs.length > 1 && best.score <= 0) {
    return {
      attachedCount: 0,
      message: "Resume upload field clear nahi mila."
    };
  }

  const attached = setFileInput(best.input, file);

  if (!attached) {
    return {
      attachedCount: 0,
      message: "Browser ne resume attach block kar diya."
    };
  }

  return {
    attachedCount: 1,
    message: `${file.name} attached to resume upload field.`
  };
}

function matchesAny(text, patterns) {
  return patterns.some((pattern) => pattern.test(text));
}

function normalFill(profile) {
  let filledCount = 0;

  getFillableElements().forEach((input) => {
    const text = normalizeText(getFieldText(input));

    if (matchesAny(text, [/\bfull\s*name\b/, /\bfullname\b/, /\byour\s*name\b/, /^name$/])) {
      filledCount += Number(setValue(input, profile.fullName, { overwrite: true }));
    } else if (matchesAny(text, [/\be-?mail\b/, /\bemail\s*address\b/])) {
      filledCount += Number(setValue(input, profile.email, { overwrite: true }));
    } else if (matchesAny(text, [/\bphone\b/, /\bmobile\b/, /\bcontact\s*(number|no)?\b/])) {
      filledCount += Number(setValue(input, profile.phone, { overwrite: true }));
    } else if (matchesAny(text, [/\baddress\b/, /\bstreet\b/])) {
      filledCount += Number(setValue(input, profile.address, { overwrite: true }));
    } else if (matchesAny(text, [/\bcity\b/, /\btown\b/])) {
      filledCount += Number(setValue(input, profile.city, { overwrite: true }));
    } else if (matchesAny(text, [/\bstate\b/, /\bprovince\b/, /\bregion\b/])) {
      filledCount += Number(setValue(input, profile.state, { overwrite: true }));
    } else if (matchesAny(text, [/\bpincode\b/, /\bpin\s*code\b/, /\bpostal\b/, /\bzip\b/])) {
      filledCount += Number(setValue(input, profile.pincode, { overwrite: true }));
    } else if (text.includes("linkedin")) {
      filledCount += Number(setValue(input, profile.linkedin, { overwrite: true }));
    } else if (text.includes("github")) {
      filledCount += Number(setValue(input, profile.github, { overwrite: true }));
    } else if (matchesAny(text, [/\bportfolio\b/, /\bwebsite\b/, /\bpersonal\s*site\b/])) {
      filledCount += Number(setValue(input, profile.portfolio, { overwrite: true }));
    } else if (matchesAny(text, [/\bresume\s*(url|link)\b/, /\bcv\s*(url|link)\b/, /^resume$/])) {
      filledCount += Number(setValue(input, profile.resumeUrl, { overwrite: true }));
    } else if (matchesAny(text, [/\bassignment\s*(url|link)?\b/, /\btask\s*(url|link)\b/, /\bproject\s*(url|link)\b/])) {
      filledCount += Number(setValue(input, profile.assignmentLink, { overwrite: true }));
    } else if (matchesAny(text, [/\bexperience\s*\(?months?\)?\b/, /\bmonths?\s*of\s*experience\b/, /\btotal\s*experience\s*months?\b/])) {
      filledCount += Number(setValue(input, profile.experienceMonths, { overwrite: true }));
    } else if (matchesAny(text, [/\bpass[-\s]*out\b/, /\bpassing\s*year\b/, /\bgraduation\s*year\b/, /\byear\s*of\s*passing\b/])) {
      filledCount += Number(setValue(input, profile.passoutYear, { overwrite: true }));
    } else if (matchesAny(text, [/\bcollege\b/, /\buniversity\b/, /\binstitute\b/, /\bschool\s*name\b/])) {
      filledCount += Number(setValue(input, profile.college, { overwrite: true }));
    } else if (matchesAny(text, [/\bdegree\b/, /\bcourse\b/, /\bprogram\b/])) {
      filledCount += Number(setValue(input, profile.degree, { overwrite: true }));
    } else if (matchesAny(text, [/\bbranch\b/, /\bspeciali[sz]ation\b/, /\bmajor\b/, /\bdepartment\b/])) {
      filledCount += Number(setValue(input, profile.branch, { overwrite: true }));
    } else if (matchesAny(text, [/\bcgpa\b/, /\bgpa\b/, /\bpercentage\b/, /\bmarks\b/])) {
      filledCount += Number(setValue(input, profile.cgpa, { overwrite: true }));
    } else if (matchesAny(text, [/\bcurrent\s*company\b/, /\blast\s*company\b/, /\bcompany\s*name\b/, /\bemployer\b/])) {
      filledCount += Number(setValue(input, profile.currentCompany, { overwrite: true }));
    } else if (matchesAny(text, [/\bnotice\s*period\b/, /\bjoining\s*time\b/, /\bavailability\b/])) {
      filledCount += Number(setValue(input, profile.noticePeriod, { overwrite: true }));
    } else if (matchesAny(text, [/\bexpected\s*(salary|ctc)\b/, /\bsalary\s*expectation\b/, /\bexpected\s*compensation\b/])) {
      filledCount += Number(setValue(input, profile.expectedSalary, { overwrite: true }));
    } else if (matchesAny(text, [/\beducation\b/, /\bqualification\b/, /\bdegree\b/])) {
      filledCount += Number(setValue(input, profile.education, { overwrite: true }));
    } else if (matchesAny(text, [/\bskills?\b/, /\btechnologies\b/])) {
      filledCount += Number(setValue(input, profile.skills, { overwrite: true }));
    } else if (matchesAny(text, [/\bsummary\b/, /\babout\b/, /\bbio\b/, /\bcover\s*letter\b/])) {
      filledCount += Number(setValue(input, profile.summary, { overwrite: true }));
    }
  });

  return filledCount;
}

function applyAiMappings(profile, mappings) {
  let filledCount = 0;

  mappings.forEach((item) => {
    const fieldId = String(item.fieldId || "");
    const profileKey = String(item.profileKey || "");
    const answer = String(item.answer || "");
    const input = document.querySelector(`[data-auto-form-filler-field-id="${fieldId}"]`);
    const value = profileKey ? profile[profileKey] : answer;

    filledCount += Number(setValue(input, value, { overwrite: false }));
  });

  return filledCount;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "GET_FIELDS") {
    sendResponse({
      fields: getVisibleFields(),
      manualFields: getManualFields()
    });
    return;
  }

  if (message.action === "NORMAL_FILL") {
    beginFillSession();
    const filledCount = normalFill(message.profile || {});
    finishFillSession(Boolean(message.appendUndo));
    sendResponse({
      filledCount,
      message: `${filledCount} field(s) filled.`
    });
    return;
  }

  if (message.action === "APPLY_AI_MAPPINGS") {
    beginFillSession();
    const filledCount = applyAiMappings(message.profile || {}, message.mappings || []);
    finishFillSession(Boolean(message.appendUndo));
    sendResponse({
      filledCount,
      message: `${filledCount} field(s) filled with AI Smart Fill.`
    });
    return;
  }

  if (message.action === "ATTACH_RESUME_FILE") {
    beginFillSession();
    const response = attachResumeFile(message.resumeFile || {});
    finishFillSession(Boolean(message.appendUndo));
    sendResponse(response);
    return;
  }

  if (message.action === "UNDO_LAST_FILL") {
    const restoredCount = undoLastFill();
    sendResponse({
      restoredCount,
      message: `${restoredCount} field(s) restored.`
    });
  }
});

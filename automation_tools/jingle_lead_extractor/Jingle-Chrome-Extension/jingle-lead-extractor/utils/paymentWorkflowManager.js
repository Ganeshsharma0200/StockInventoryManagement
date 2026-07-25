import {
  DEFAULT_PAYMENT_CURRENCY,
  DEFAULT_PAYMENT_PRICE,
  PAYMENT_CURRENCIES,
  PAYMENT_STATUS,
  PAYMENT_TOOL_URLS
} from "./constants.js";

const GEMINI_PAYMENT_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

export function getDefaultPaymentWorkflow() {
  return {
    paymentStatus: "Not Started",
    paymentProductTitle: "",
    paymentPageDescription: "",
    paymentPrice: DEFAULT_PAYMENT_PRICE,
    paymentCurrency: DEFAULT_PAYMENT_CURRENCY,
    gumroadUrl: PAYMENT_TOOL_URLS.gumroad,
    paymentLink: "",
    paymentNotes: "",
    paymentUpdatedAt: ""
  };
}

export function normalizePaymentWorkflowFields(lead = {}) {
  const defaults = getDefaultPaymentWorkflow();
  const paymentStatus = PAYMENT_STATUS.includes(lead.paymentStatus) ? lead.paymentStatus : defaults.paymentStatus;

  return {
    paymentStatus,
    paymentProductTitle: cleanText(lead.paymentProductTitle),
    paymentPageDescription: cleanMultilineText(lead.paymentPageDescription),
    paymentPrice: cleanPrice(lead.paymentPrice || defaults.paymentPrice),
    paymentCurrency: PAYMENT_CURRENCIES.includes(lead.paymentCurrency) ? lead.paymentCurrency : defaults.paymentCurrency,
    gumroadUrl: cleanText(lead.gumroadUrl) || defaults.gumroadUrl,
    paymentLink: cleanText(lead.paymentLink),
    paymentNotes: cleanMultilineText(lead.paymentNotes),
    paymentUpdatedAt: cleanText(lead.paymentUpdatedAt)
  };
}

export function buildDefaultPaymentTitle(lead = {}) {
  const businessName = cleanText(lead.businessName);
  return businessName ? `Custom Jingle for ${businessName}` : "Custom Business Jingle";
}

export function buildDefaultPaymentDescription(lead = {}) {
  const businessName = cleanText(lead.businessName) || "your business";
  return `Get the premium unwatermarked version of your custom brand jingle created for ${businessName}. This jingle is designed to make your business more memorable, catchy, and easy for customers to recognize across ads, reels, radio spots, website content, and local promotions. Your purchase includes the final clean audio file without watermark and commercial usage rights for your business marketing. Use it to strengthen brand recall, create a professional sound identity, and make your business stand out.`;
}

export function buildGeminiPaymentDescriptionPrompt(lead = {}) {
  return `Act as an elite digital product copywriter for a custom jingle production business.

Create a compelling payment page description for a business buying its premium unwatermarked custom jingle.

Rules:
- Return only the final payment page description.
- Length: 4 to 6 short lines.
- Language: US English.
- Professional and persuasive.
- Mention that they are buying the premium unwatermarked jingle.
- Mention full commercial usage rights.
- Mention the jingle vibe based on the lyrics.
- Mention the ROI: stronger brand recall, better ad performance, and customer memory.
- Do not make unrealistic guarantees.
- Do not include citations.
- Do not mention platform/CMS.
- Do not mention physical location.
- Do not use bullet points.

Business Name:
${cleanText(lead.businessName)}

Business Description:
${cleanMultilineText(lead.businessDescription)}

Jingle Lyrics:
${cleanMultilineText(lead.jingleLyrics)}`;
}

export async function callGeminiForPaymentDescription(prompt, apiKey) {
  const key = String(apiKey || "").trim();
  if (!key) throw new Error("Gemini API key missing.");

  const response = await fetch(`${GEMINI_PAYMENT_ENDPOINT}?key=${encodeURIComponent(key)}`, {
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
        temperature: 0.5
      }
    })
  });

  if (!response.ok) {
    const errorText = await safeReadText(response);
    throw new Error(`Gemini payment description request failed: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  const text = (data.candidates?.[0]?.content?.parts || [])
    .map((part) => part.text || "")
    .join("\n")
    .trim();

  if (!text) throw new Error("Gemini returned an empty payment description.");
  return cleanPaymentDescription(text);
}

export async function generatePaymentDraftForLead(lead = {}, settings = {}) {
  const now = new Date().toISOString();
  const title = buildDefaultPaymentTitle(lead);
  let description = buildDefaultPaymentDescription(lead);

  if (settings.geminiApiKey && lead.businessDescription && lead.jingleLyrics) {
    try {
      description = await callGeminiForPaymentDescription(
        buildGeminiPaymentDescriptionPrompt(lead),
        settings.geminiApiKey
      );
    } catch (error) {
      console.warn("Gemini payment description failed; using local template.", error);
    }
  }

  return {
    ...lead,
    paymentStatus: "Payment Draft Ready",
    paymentProductTitle: title,
    paymentPageDescription: description,
    paymentPrice: cleanPrice(lead.paymentPrice || DEFAULT_PAYMENT_PRICE),
    paymentCurrency: PAYMENT_CURRENCIES.includes(lead.paymentCurrency) ? lead.paymentCurrency : DEFAULT_PAYMENT_CURRENCY,
    gumroadUrl: cleanText(lead.gumroadUrl) || PAYMENT_TOOL_URLS.gumroad,
    paymentUpdatedAt: now,
    status: "Payment Draft Ready",
    updatedAt: now
  };
}

export function updatePaymentWorkflowForLead(lead = {}, paymentData = {}) {
  const now = new Date().toISOString();
  const current = normalizePaymentWorkflowFields(lead);
  const validated = validatePaymentWorkflowData({
    ...current,
    ...paymentData
  });
  const mappedStatus = getLeadStatusFromPaymentStatus(validated.paymentStatus);

  return {
    ...lead,
    ...validated,
    status: mappedStatus || lead.status || "New",
    paymentUpdatedAt: now,
    updatedAt: now
  };
}

export function markPaymentStatus(lead = {}, newPaymentStatus) {
  if (!PAYMENT_STATUS.includes(newPaymentStatus)) {
    throw new Error("Invalid payment status.");
  }

  return updatePaymentWorkflowForLead(lead, {
    ...normalizePaymentWorkflowFields(lead),
    paymentStatus: newPaymentStatus
  });
}

export function getLeadStatusFromPaymentStatus(paymentStatus) {
  const mapping = {
    "Not Started": "",
    "Payment Draft Ready": "Payment Draft Ready",
    "Gumroad Product Created": "Gumroad Product Created",
    "Payment Link Ready": "Payment Link Ready",
    "Payment Failed": "Payment Failed"
  };

  return mapping[paymentStatus] || "";
}

export function validatePaymentWorkflowData(paymentData = {}) {
  const paymentStatus = PAYMENT_STATUS.includes(paymentData.paymentStatus) ? paymentData.paymentStatus : "Not Started";
  const paymentCurrency = PAYMENT_CURRENCIES.includes(paymentData.paymentCurrency) ? paymentData.paymentCurrency : DEFAULT_PAYMENT_CURRENCY;
  const paymentPrice = cleanPrice(paymentData.paymentPrice || DEFAULT_PAYMENT_PRICE);
  const paymentProductTitle = cleanText(paymentData.paymentProductTitle);
  const paymentPageDescription = cleanMultilineText(paymentData.paymentPageDescription);
  const paymentLink = cleanText(paymentData.paymentLink);
  const gumroadUrl = cleanText(paymentData.gumroadUrl) || PAYMENT_TOOL_URLS.gumroad;

  if (!isPositivePrice(paymentPrice)) {
    throw new Error("Payment price must be a positive number.");
  }

  if (paymentStatus !== "Not Started") {
    if (!paymentProductTitle) throw new Error("Payment product title cannot be empty.");
    if (!paymentPageDescription) throw new Error("Payment page description cannot be empty.");
  }

  if (paymentStatus === "Payment Link Ready" && !isHttpUrl(paymentLink)) {
    throw new Error("Payment link is required before marking ready.");
  }

  return {
    paymentStatus,
    paymentProductTitle,
    paymentPageDescription,
    paymentPrice,
    paymentCurrency,
    gumroadUrl,
    paymentLink,
    paymentNotes: cleanMultilineText(paymentData.paymentNotes),
    paymentUpdatedAt: cleanText(paymentData.paymentUpdatedAt)
  };
}

export function buildPaymentWorkflowInstructions(lead = {}) {
  return [
    `Copy title: ${lead.paymentProductTitle || buildDefaultPaymentTitle(lead)}.`,
    "Copy the payment page description.",
    "Open Gumroad manually.",
    "Create the product manually.",
    "Upload the final unwatermarked audio manually.",
    "Paste the payment link back into this workflow.",
    "Mark Payment Link Ready after checking the link."
  ].join("\n");
}

function cleanPaymentDescription(text = "") {
  return String(text || "")
    .replace(/```[\s\S]*?```/g, (match) => match.replace(/```[a-z]*|```/gi, ""))
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*]\s+/gm, "")
    .replace(/\[[0-9]+\]/g, "")
    .replace(/\((?:source|citation|ref(?:erence)?)[:\s][^)]+\)/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function cleanPrice(value) {
  return String(value || "").trim().replace(/[^\d.]/g, "");
}

function isPositivePrice(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0;
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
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

async function safeReadText(response) {
  try {
    return await response.text();
  } catch {
    return "";
  }
}

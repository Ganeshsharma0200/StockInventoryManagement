import { DEFAULT_SETTINGS } from "./constants.js";

const GEMINI_JINGLE_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

const MAX_LYRICS_CHARACTERS = 700;

const FAMOUS_BRAND_REFERENCES = [
  "mcdonald",
  "coca-cola",
  "coke",
  "pepsi",
  "nike",
  "apple",
  "disney",
  "starbucks",
  "kfc",
  "burger king",
  "amazon"
];

export function buildJingleLyricsPrompt(lead = {}) {
  const businessName = cleanPlainText(lead.businessName);
  const website = cleanPlainText(lead.website);
  const businessDescription = cleanPlainText(lead.businessDescription);

  if (!businessName) throw new Error("Business name is required before generating jingle lyrics.");
  if (!website) throw new Error("Website is required before generating jingle lyrics.");
  if (!businessDescription) throw new Error("Generate business description first.");

  return `Act as a World-Class Advertising Copywriter, Consumer Psychologist, and Master Jingle Creator.

I will provide you with a business description and a website link. Your goal is to create an unforgettable, original, heart-winning brand jingle for this business.

You must create a jingle based on these proven advertising principles:
1. Simplicity & Brevity: Use everyday language that is easy to pronounce and sing.
2. Earworm Rhythm: Use short, memorable, rhythmic lines with natural repetition.
3. Emotional Anchor: Connect the business to a clear emotion such as trust, joy, comfort, energy, relief, confidence, care, or excitement.
4. Seamless Brand Integration: Make the business name or core value feel natural and memorable.
5. Commercial Use: The jingle should be useful for short ads, reels, radio spots, local promotions, and brand recall.

STRICT RULES:
- Return only valid JSON.
- Do not include explanations outside JSON.
- Do not copy famous jingles or copyrighted lyrics.
- Do not reference famous brands.
- Do not mention physical location.
- Do not mention website platform/CMS.
- Do not invent unsupported claims.
- Lyrics must be original.
- Final lyrics must be under 700 characters.
- Language must be English.
- Keep the jingle catchy, simple, and brand-friendly.

Business Name:
${businessName}

Website:
${website}

Business Description:
${businessDescription}

Required JSON output:
{
  "concepts": [
    {
      "option": 1,
      "name": "Energetic & Catchy",
      "hook": "",
      "voiceType": "Male Voice or Female Voice",
      "reason": ""
    },
    {
      "option": 2,
      "name": "Emotional & Trust-building",
      "hook": "",
      "voiceType": "Male Voice or Female Voice",
      "reason": ""
    },
    {
      "option": 3,
      "name": "Rhythmic & Fun",
      "hook": "",
      "voiceType": "Male Voice or Female Voice",
      "reason": ""
    }
  ],
  "selectedOption": 1,
  "selectedReason": "",
  "voiceType": "",
  "vocalStyle": "",
  "instrumentalCues": "",
  "lyrics": "",
  "outro": "",
  "bestTrimSection": ""
}

The bestTrimSection must specify exactly which 10-15 second part of the lyrics should be used as a short preview.`;
}

export async function callGeminiForJingleLyrics(prompt, apiKey) {
  const key = String(apiKey || "").trim();
  if (!key) throw new Error("Gemini API key missing. Add it in Settings.");

  const response = await fetch(`${GEMINI_JINGLE_ENDPOINT}?key=${encodeURIComponent(key)}`, {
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
        temperature: 0.7,
        responseMimeType: "application/json"
      }
    })
  });

  if (!response.ok) {
    const errorText = await safeReadText(response);
    throw new Error(`Gemini jingle lyrics request failed: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  const text = extractGeminiText(data);
  if (!text) throw new Error("Gemini returned an empty jingle response.");
  return parseJsonSafely(text);
}

export function validateJingleOutput(output = {}) {
  const concepts = Array.isArray(output.concepts) ? output.concepts : [];
  const cleanConcepts = concepts.slice(0, 3).map((concept, index) => ({
    option: Number(concept.option) || index + 1,
    name: cleanPlainText(concept.name) || `Concept ${index + 1}`,
    hook: cleanCreativeText(concept.hook),
    voiceType: cleanPlainText(concept.voiceType) || "Male Voice or Female Voice",
    reason: cleanCreativeText(concept.reason)
  }));

  if (!cleanConcepts.length) {
    cleanConcepts.push({
      option: 1,
      name: "Catchy Brand Recall",
      hook: "",
      voiceType: "Male Voice or Female Voice",
      reason: "Simple, memorable, and suitable for short commercial use."
    });
  }

  const selectedOption = cleanConcepts.some((concept) => concept.option === Number(output.selectedOption))
    ? Number(output.selectedOption)
    : cleanConcepts[0].option;
  const lyrics = cleanLyricsText(output.lyrics);

  if (!lyrics) throw new Error("Gemini returned empty jingle lyrics.");

  return {
    concepts: cleanConcepts,
    selectedOption,
    selectedReason: cleanCreativeText(output.selectedReason),
    voiceType: cleanPlainText(output.voiceType) || cleanConcepts.find((concept) => concept.option === selectedOption)?.voiceType || "Male Voice or Female Voice",
    vocalStyle: cleanCreativeText(output.vocalStyle) || "Warm, clear, upbeat commercial vocal.",
    instrumentalCues: cleanCreativeText(output.instrumentalCues) || "Bright, friendly instrumentation with a memorable short hook.",
    lyrics,
    outro: cleanCreativeText(output.outro) || "End with the business name and a clean musical button.",
    bestTrimSection: cleanCreativeText(output.bestTrimSection) || "Use the strongest hook and final brand-name line as the 10-15 second preview."
  };
}

export async function generateJingleLyricsForLead(lead = {}, settings = {}) {
  const now = new Date().toISOString();
  const mergedSettings = { ...DEFAULT_SETTINGS, ...settings };

  if (!mergedSettings.geminiApiKey) {
    return {
      ...lead,
      jingleLyricsStatus: "Gemini API Key Missing",
      updatedAt: now
    };
  }

  if (!cleanPlainText(lead.businessDescription)) {
    return {
      ...lead,
      jingleLyricsStatus: "Business Description Missing",
      updatedAt: now
    };
  }

  try {
    const prompt = buildJingleLyricsPrompt(lead);
    let output = await callGeminiForJingleLyrics(prompt, mergedSettings.geminiApiKey);

    if (String(output.lyrics || "").length > MAX_LYRICS_CHARACTERS) {
      output = await retryShorterLyricsIfNeeded(lead, mergedSettings, output);
    }

    const validated = validateJingleOutput(output);
    const selectedConcept = validated.concepts.find((concept) => concept.option === validated.selectedOption) || validated.concepts[0];

    return {
      ...lead,
      jingleConcepts: validated.concepts,
      selectedJingleConcept: formatSelectedConcept(selectedConcept, validated.selectedReason),
      jingleLyrics: validated.lyrics,
      jingleVoiceType: validated.voiceType,
      jingleVocalStyle: validated.vocalStyle,
      jingleInstrumentalCues: validated.instrumentalCues,
      jingleOutro: validated.outro,
      jingleTrimSection: validated.bestTrimSection,
      jingleLyricsStatus: "Jingle Lyrics Ready",
      jingleLyricsGeneratedAt: now,
      status: "Jingle Lyrics Ready",
      updatedAt: now
    };
  } catch (error) {
    console.warn("Jingle lyrics generation failed:", error);
    return {
      ...lead,
      jingleLyricsStatus: "Jingle Lyrics Failed",
      updatedAt: now
    };
  }
}

export async function generateJingleLyricsForLeads(leads = [], settings = {}, onProgress) {
  const sourceLeads = Array.isArray(leads) ? leads : [];
  const targets = sourceLeads.filter((lead) => {
    if (!lead.businessDescription) return false;
    if (settings.forceRegenerate) return true;
    return !lead.jingleLyrics;
  });
  const updatedByKey = new Map();
  const delayMs = Number(settings.delayMs ?? settings.delayBetweenRequestsMs ?? DEFAULT_SETTINGS.delayMs);

  for (let index = 0; index < targets.length; index += 1) {
    const lead = targets[index];
    onProgress?.(index + 1, targets.length, lead);
    const updatedLead = await generateJingleLyricsForLead(lead, settings);
    updatedByKey.set(getInternalLeadKey(lead), updatedLead);
    if (index < targets.length - 1) await sleep(delayMs);
  }

  return sourceLeads.map((lead) => updatedByKey.get(getInternalLeadKey(lead)) || lead);
}

export function cleanLyricsText(text = "") {
  const cleaned = cleanCreativeText(text)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");

  if (cleaned.length <= MAX_LYRICS_CHARACTERS) return cleaned;
  return cleaned.slice(0, MAX_LYRICS_CHARACTERS).replace(/\s+\S*$/, "").trim();
}

export async function retryShorterLyricsIfNeeded(lead = {}, settings = {}, previousOutput = {}) {
  if (String(previousOutput.lyrics || "").length <= MAX_LYRICS_CHARACTERS) return previousOutput;

  const prompt = `${buildJingleLyricsPrompt(lead)}

The previous JSON response had lyrics longer than ${MAX_LYRICS_CHARACTERS} characters.
Rewrite the same jingle idea with the same commercial style, but make the "lyrics" value under ${MAX_LYRICS_CHARACTERS} characters.
Return the full corrected JSON object only.

Previous JSON:
${JSON.stringify(previousOutput)}`;

  try {
    return await callGeminiForJingleLyrics(prompt, settings.geminiApiKey);
  } catch (error) {
    console.warn("Shorter jingle retry failed; local trimming will be used.", error);
    return previousOutput;
  }
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, Number(ms) || 0)));
}

function extractGeminiText(data = {}) {
  return (data.candidates?.[0]?.content?.parts || [])
    .map((part) => part.text || "")
    .join("\n")
    .trim();
}

function parseJsonSafely(text) {
  const stripped = String(text || "")
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();

  try {
    return JSON.parse(stripped);
  } catch {
    const match = stripped.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("Gemini returned invalid JSON.");
    return JSON.parse(match[0]);
  }
}

function cleanCreativeText(value = "") {
  let text = String(value || "")
    .replace(/```(?:json)?|```/gi, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*]\s+/gm, "")
    .replace(/\[[0-9]+\]/g, "")
    .replace(/\((?:source|citation|ref(?:erence)?)[:\s][^)]+\)/gi, "")
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  for (const brand of FAMOUS_BRAND_REFERENCES) {
    const escaped = escapeRegExp(brand);
    const comparisonPattern = new RegExp(`\\b(?:like|as|similar to|inspired by|style of)\\s+(?:the\\s+)?${escaped}\\b`, "gi");
    const jinglePattern = new RegExp(`\\b${escaped}\\s+(?:jingle|ad|advertising|commercial|song)\\b`, "gi");
    text = text
      .replace(comparisonPattern, "")
      .replace(jinglePattern, "")
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  return text;
}

function cleanPlainText(value = "") {
  return cleanCreativeText(value).replace(/\s+/g, " ").trim();
}

function formatSelectedConcept(concept = {}, selectedReason = "") {
  const parts = [
    concept.name,
    concept.hook ? `Hook: ${concept.hook}` : "",
    selectedReason || concept.reason
  ].filter(Boolean);
  return parts.join(" | ");
}

function getInternalLeadKey(lead = {}) {
  return `${String(lead.website || "").trim().toLowerCase()}|${String(lead.businessName || "").trim().toLowerCase()}`;
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function safeReadText(response) {
  try {
    return await response.text();
  } catch {
    return "";
  }
}

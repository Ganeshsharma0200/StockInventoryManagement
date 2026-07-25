# Gemini Model Capabilities For This Automation

Generated: 2026-05-26

This project is configured to use these Gemini models from `.env`:

| Purpose | Model |
| --- | --- |
| Text cleaning, JSON validation, business/jingle prompts | `gemini-2.5-flash` |
| Text fallback | `gemini-2.5-flash-lite`, `gemini-2.0-flash-lite` |

## Main Text Model: gemini-2.5-flash

Official model capacity:

| Item | Value |
| --- | --- |
| Model code | `gemini-2.5-flash` |
| Input types | Text, images, video, audio |
| Output type | Text |
| Input token limit | 1,048,576 |
| Output token limit | 65,536 |
| Knowledge cutoff | January 2025 |
| Latest update listed by docs | June 2025 |

Supported API methods visible under the configured key:

- `generateContent`
- `countTokens`
- `createCachedContent`
- `batchGenerateContent`

Useful capabilities from the official docs:

- Structured JSON outputs
- Thinking/reasoning
- URL context
- Google Search grounding
- Google Maps grounding
- Function calling
- Code execution
- File search
- Batch API
- Context caching
- Flex inference
- Priority inference

Not supported by this exact text model:

- Audio generation
- Image generation
- Live API

## What This Means For The Lead System

Gemini is optional for the first lead collection workflow. The automation can collect business names, websites, and regex-found emails without Gemini.

When `--use-gemini-cleaning` is enabled, Gemini is used only as a cleaner/classifier:

- Input: business name, website URL, raw website text, and raw emails already found by regex.
- Output required: valid JSON with `business_name`, `website`, and `emails`.
- Safety rule: Gemini is not allowed to guess emails.
- Code enforcement: if Gemini returns an email that was not already found by regex, the automation drops it.

So Gemini can remove messy, fake, no-reply, placeholder, or irrelevant third-party emails, but it cannot invent new contacts.

## Active Models Seen From Your Gemini API Key

The key successfully listed these relevant models:

| Model | Input Tokens | Output Tokens | Notes |
| --- | ---: | ---: | --- |
| `gemini-2.5-flash` | 1,048,576 | 65,536 | Best default for this automation |
| `gemini-2.5-flash-lite` | 1,048,576 | 65,536 | Faster/lower-cost option for high volume |
| `gemini-2.0-flash` | 1,048,576 | 8,192 | Older flash model |
| `gemini-2.0-flash-lite` | 1,048,576 | 8,192 | Older lite model |

## Recommended Use In This Project

For now:

```powershell
python -m jingle_automation collect-leads --source auto --auto-market --limit 50 --use-gemini-cleaning
```

For maximum free/low-cost stability:

- Keep `GEMINI_TEXT_MODEL=gemini-2.5-flash`.
- Use Gemini only for cleaning after regex extraction.
- Do not send every website page if not needed; the extractor already limits text size.
- Keep daily lead limits around 20 to 50.

For jingle asset generation:

- Use `gemini-2.5-flash` to write business descriptions, hooks, lyrics, and email copy.
- If quota is exhausted, the automation falls back to `gemini-2.5-flash-lite` and then `gemini-2.0-flash-lite`.

## Rate Limit Notes

Gemini rate limits are project-based, not just API-key-based. They are measured using requests per minute, input tokens per minute, and requests per day. The actual active limits can change by usage tier and should be checked in Google AI Studio.

## Official Sources

- Gemini 2.5 Flash model details: https://ai.google.dev/gemini-api/docs/models/gemini-2.5-flash
- Gemini models overview: https://ai.google.dev/gemini-api/docs/models
- Gemini text generation: https://ai.google.dev/gemini-api/docs/text-generation
- Gemini rate limits: https://ai.google.dev/gemini-api/docs/rate-limits

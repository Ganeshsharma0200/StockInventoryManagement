# Jingle Lead Extractor - PRD and Technical Architecture

## 1. Project Overview

Jingle Lead Extractor is a Chrome Extension Manifest V3 tool, with an optional local Node.js helper server, for finding public business leads for a custom commercial jingle business.

The product helps the owner move from a daily niche and market selection to a clean lead CSV that can later feed jingle creation, watermark preview, payment page preparation, and email draft workflows.

The first version must stay intentionally conservative:

- It does not bypass captcha.
- It does not aggressively scrape Google Maps.
- It does not auto-send bulk emails.
- It does not guess or invent emails.
- It only collects public business data from visible pages or supported APIs.

The required final CSV output has exactly three columns:

```csv
Business Name,Website,Emails
```

## 2. Business Goal

The business sells custom commercial jingles to local businesses. The owner needs a repeatable workflow that reduces manual work in these areas:

- Choosing a niche and market for the day.
- Finding businesses in that niche and market.
- Collecting business name and website from public/API sources.
- Extracting visible public emails from business websites.
- Cleaning extracted emails without hallucinating new ones.
- Exporting a simple CSV for downstream jingle production.
- Later generating jingle prompts, watermark tracking, payment descriptions, and outreach drafts.

The MVP success outcome is:

> A user uploads niche and market files, selects or auto-rotates a niche/market pair, finds businesses through Overpass/OpenStreetMap, extracts public website emails, optionally validates them with Gemini, and exports `jingle_leads_YYYY-MM-DD.csv` with exactly `Business Name`, `Website`, and `Emails`.

## 3. Users and Jobs To Be Done

Primary user:

- A solo business owner selling custom jingles to local businesses.

Core job:

- "Every day, I want to pick one niche and one city, collect a small clean list of businesses with websites and public emails, and export them for jingle sales work."

Secondary future job:

- "After I have a lead, I want to generate a business description, jingle lyrics, payment page copy, and reviewed email draft without sending anything automatically."

## 4. User Workflow

### Phase 1 Lead Extractor Workflow

1. Open the Chrome Extension popup.
2. Upload a niche TXT or CSV file.
3. Upload a market TXT or CSV file.
4. Choose manual mode or auto daily mode.
5. Select one niche and one market, or let the tool calculate today's pair.
6. Choose lead source.
7. Click `Start Search`.
8. Review discovered businesses in the results table.
9. Click `Extract Emails` for selected leads or current website.
10. Optionally click `Validate with Gemini`.
11. Review counters and statuses.
12. Export CSV.
13. Clear data when needed.

### Manual Current Website Email Workflow

1. User opens a business website in Chrome.
2. User clicks the extension.
3. User clicks `Extract emails from current website`.
4. Extension extracts from the current visible page.
5. Extension optionally requests the service worker or local helper to fetch known pages such as `/contact`.
6. Emails are saved into the matching lead, or into a new lead if no matching lead exists.

### Manual Google Maps Visible Capture Workflow

1. User manually opens Google Maps.
2. User manually searches a query such as `Coffee Shops & Cafes in Dallas, USA`.
3. User does any scrolling or interaction manually.
4. User clicks `Capture visible Google Maps results`.
5. Extension reads only visible DOM text and links currently present on the page.
6. Extension saves visible business names and visible website links where available.
7. No auto-scroll, no automated pagination, no captcha bypass, no hidden endpoint scraping.

## 5. Feature List

### MVP Features

- Chrome Extension Manifest V3.
- Popup dashboard.
- Upload niche list file.
- Upload market/country/city list file.
- Niche dropdown.
- Market dropdown.
- Manual mode.
- Auto daily mode.
- Lead source selector.
- Overpass/OpenStreetMap source.
- Website email extractor.
- Optional local helper fallback for blocked website fetches.
- Gemini email validation and cleanup.
- Results table.
- Counters:
  - Total Leads
  - Websites Found
  - Emails Found
  - Duplicates Removed
- Export CSV.
- Clear data.
- Settings/options page.
- Local storage/history using `chrome.storage.local`.

### Phase 2 Features

- Geoapify Places API source.
- Yelp Fusion API source.
- Foursquare Places API source.
- Manual Google Maps visible capture.
- Better niche-to-category mapping.
- Import/export app backup JSON.

### Phase 3 Features

- Pick one lead for jingle workflow.
- Generate 10-15 line business description prompt output.
- Generate jingle concepts and lyrics.
- Store lyrics/status per business.
- Manual AI music step tracking.

### Phase 4 Features

- Audio file status tracking.
- MP3/WAV conversion checklist.
- Watermark status tracking.
- Payment page description generation.
- Gumroad/payment link storage.
- Email draft generation.
- Review-only outreach workflow.

## 6. Product Requirements

### File Upload Requirements

Niche file:

- Accept `.txt` and `.csv`.
- Parse one niche per line.
- Ignore blank lines.
- Trim whitespace.
- Remove duplicates case-insensitively.

Example:

```txt
Coffee Shops & Cafes
Dental Clinics
Pizza Delivery Services
```

Market file:

- Accept `.txt` and `.csv`.
- Recommended format: `Country,City`.
- Also allow one city per line, but mark country blank.
- Trim whitespace.
- Remove duplicates by normalized `country + city`.

Example:

```csv
USA,Dallas
USA,Austin
Canada,Toronto
United Kingdom,London
```

### Selection Requirements

Manual mode:

- User selects niche from dropdown.
- User selects market from dropdown.
- Tool builds search query:

```txt
[Niche] in [City], [Country]
```

Auto daily mode:

- Tool selects one niche and one market based on local date.
- The same date should produce the same pair.
- New dates should rotate to a new pair.
- Store selection in `dailySelectionHistory`.

Recommended deterministic algorithm:

```txt
daysSinceEpoch = floor(localMidnightTimestamp / 86400000)
nicheIndex = daysSinceEpoch % niches.length
marketIndex = floor(daysSinceEpoch / niches.length) % markets.length
```

This rotates niche daily and advances market after a full niche cycle.

### Lead Table Requirements

Each row should show:

- Business Name
- Website
- Emails
- Source
- Niche
- Market
- Status
- Created Date

The CSV export must include only:

- Business Name
- Website
- Emails

## 7. Chrome Extension Architecture

### Extension Contexts

The extension should use these MV3 parts:

- `manifest.json`
- Popup page: `popup.html`, `popup.js`, `popup.css`
- Options page: `options.html`, `options.js`, `options.css`
- Service worker: `background.js`
- Content scripts:
  - `content/extractVisibleEmails.js`
  - `content/googleMapsVisibleCapture.js`
- Shared modules:
  - storage
  - CSV export
  - URL normalization
  - email extraction
  - API clients

### Responsibilities

Popup:

- Main dashboard UI.
- File uploads.
- Dropdowns and auto daily selection.
- Start search button.
- Email extraction controls.
- Gemini validation controls.
- Results table and counters.
- Export and clear actions.

Options page:

- Save API keys.
- Save daily lead limit.
- Save request delay.
- Save preferred lead source.
- Enable/disable Gemini validation.

Service worker:

- Handles long-running operations triggered by the popup.
- Runs API calls to Overpass, Geoapify, Yelp, Foursquare, and Gemini.
- Coordinates website fetch attempts where Chrome permissions allow.
- Calls optional local helper when browser fetch fails.
- Writes updates to `chrome.storage.local`.

Content scripts:

- Extract visible emails from the currently active page.
- Capture only visible Google Maps result information after explicit user click.
- Send extracted data to the extension via message passing.

Storage layer:

- Wrap `chrome.storage.local.get` and `chrome.storage.local.set`.
- Keep all stored objects JSON-serializable.
- Avoid in-memory-only state because MV3 service workers can be restarted.

### Suggested Manifest Permissions

MVP permissions:

```json
{
  "manifest_version": 3,
  "name": "Jingle Lead Extractor",
  "version": "0.1.0",
  "action": {
    "default_popup": "popup/popup.html",
    "default_title": "Jingle Lead Extractor"
  },
  "options_page": "options/options.html",
  "background": {
    "service_worker": "background/background.js",
    "type": "module"
  },
  "permissions": [
    "activeTab",
    "scripting",
    "storage",
    "downloads"
  ],
  "host_permissions": [
    "https://overpass-api.de/*",
    "https://generativelanguage.googleapis.com/*",
    "http://localhost:3789/*"
  ]
}
```

Optional Phase 2 host permissions:

```json
[
  "https://api.geoapify.com/*",
  "https://api.yelp.com/*",
  "https://api.foursquare.com/*",
  "https://www.google.com/maps/*"
]
```

For arbitrary business websites, prefer one of these approaches:

- User-invoked `activeTab` capture for the current page.
- Optional host permission request for specific sites.
- Optional local helper server for website fetching.

Avoid requesting `<all_urls>` in the MVP unless there is a clear user-approved reason, because broad host permissions increase security risk and Chrome Web Store review friction.

### Official Reference Notes

- `chrome.storage.local` is suitable for extension-local persistence and currently has a 10 MB default quota unless `unlimitedStorage` is used.
- Content scripts can read page DOM and pass information to the extension.
- Content scripts are still subject to same-origin limits for network requests.
- Extension pages/service workers can make cross-origin requests when host permissions are declared.
- `activeTab` gives temporary access after a user gesture and is appropriate for manual current-page capture.

## 8. Optional Node.js Helper Server Architecture

### Purpose

The local helper exists because some business websites block direct browser fetches due to CORS or browser security policy. The helper fetches public website pages from `localhost` and returns extracted emails and page text samples.

The helper must be optional. The Chrome Extension should still work without it for:

- File uploads.
- Overpass search.
- Current visible page email extraction.
- Gemini validation.
- CSV export.

### Local Server

Recommended stack:

- Node.js 20+
- Express
- Zod for request validation
- Cheerio for HTML parsing
- Undici or native `fetch`
- Helmet for basic headers
- CORS restricted to the Chrome Extension origin and `localhost`

Default local URL:

```txt
http://localhost:3789
```

### Helper Endpoints

Health check:

```http
GET /health
```

Response:

```json
{
  "ok": true,
  "name": "Jingle Lead Extractor Helper",
  "version": "0.1.0"
}
```

Extract emails from website:

```http
POST /extract-emails
Content-Type: application/json

{
  "businessName": "ABC Coffee Roasters",
  "website": "https://abccoffee.com",
  "paths": ["/", "/contact", "/contact-us", "/about", "/about-us", "/support", "/team", "/privacy", "/privacy-policy"]
}
```

Response:

```json
{
  "businessName": "ABC Coffee Roasters",
  "website": "https://abccoffee.com",
  "rawEmails": ["hello@abccoffee.com", "info@abccoffee.com"],
  "pagesChecked": [
    "https://abccoffee.com/",
    "https://abccoffee.com/contact"
  ],
  "pageTextSample": "ABC Coffee Roasters offers..."
}
```

### Helper Safety Requirements

The helper must not become an unsafe open proxy.

Required guardrails:

- Accept only `http` and `https` URLs.
- Reject private IP ranges, loopback targets other than its own health route, link-local IPs, and internal hostnames.
- Do not follow more than 3 redirects.
- Enforce timeout, for example 10 seconds per page.
- Enforce max response size, for example 2 MB per page.
- Fetch only the configured path list.
- Respect daily lead limit and delay settings.
- Do not fetch pages behind login.
- Do not run JavaScript in fetched pages.
- Do not bypass bot checks, captcha, paywalls, or access controls.

## 9. Data Model

### Lead

```ts
export type LeadStatus =
  | "New"
  | "Website Found"
  | "No Website"
  | "Email Extracted"
  | "No Email Found"
  | "Validated"
  | "Gemini Failed"
  | "Fetch Failed"
  | "Duplicate Merged"
  | "Lyrics Ready";

export interface Lead {
  businessName: string;
  website: string;
  emails: string[];
  primaryEmail: string;
  source: string;
  niche: string;
  market: string;
  city: string;
  country: string;
  status: LeadStatus;
  createdAt: string;
}
```

### Market

```ts
export interface Market {
  country: string;
  city: string;
  raw: string;
}
```

### Settings

```ts
export interface Settings {
  geminiApiKey: string;
  geoapifyApiKey: string;
  yelpApiKey: string;
  foursquareApiKey: string;
  dailyLeadLimit: number;
  delayBetweenRequestsMs: number;
  preferredLeadSource: "overpass" | "geoapify" | "yelp" | "foursquare" | "googleMapsVisible";
  enableGeminiValidation: boolean;
  localHelperEnabled: boolean;
  localHelperUrl: string;
}
```

### Storage Shape

```ts
export interface AppStorage {
  niches: string[];
  markets: Market[];
  leads: Lead[];
  settings: Settings;
  lastSelectedNiche: string;
  lastSelectedMarketKey: string;
  dailySelectionHistory: Record<string, {
    date: string;
    niche: string;
    city: string;
    country: string;
  }>;
}
```

## 10. Duplicate Handling

### Website Normalization

Normalize before duplicate comparison:

1. Trim whitespace.
2. Lowercase hostname.
3. Remove `http://` vs `https://` difference for the dedupe key.
4. Remove leading `www.` for the dedupe key.
5. Remove trailing slash.
6. Remove common tracking query parameters.
7. Ignore URL fragments.

Example:

```txt
https://www.Example.com/
http://example.com
https://example.com?utm_source=x
```

All become dedupe key:

```txt
example.com
```

### Merge Rules

If a new lead has the same normalized website:

- Keep the older lead's `createdAt`.
- Merge emails.
- Remove duplicate emails case-insensitively.
- Prefer the more complete business name if one is blank or generic.
- Append source information if useful internally.
- Increment `duplicatesRemoved`.
- Mark status as `Duplicate Merged` only if helpful in UI; do not export status.

If website is blank:

- Dedupe by normalized business name plus city/country.
- Do not merge two blank-website leads from different cities.

## 11. API Source Strategy

### Source Interface

Each lead source should implement the same interface:

```ts
export interface LeadSearchInput {
  niche: string;
  city: string;
  country: string;
  limit: number;
}

export interface SourceLead {
  businessName: string;
  website: string;
  source: string;
  raw: unknown;
}

export interface LeadSource {
  id: string;
  label: string;
  requiresApiKey: boolean;
  search(input: LeadSearchInput, settings: Settings): Promise<SourceLead[]>;
}
```

This keeps the UI independent from each API's response format.

### Source 1: Overpass/OpenStreetMap

Role:

- Free default source.
- Best for basic local business discovery where OSM has good tags.
- Often returns business names, sometimes websites.

Endpoint:

```txt
https://overpass-api.de/api/interpreter
```

Recommended flow:

1. Convert city/country to an Overpass area.
2. Map niche to OSM tags.
3. Query nodes, ways, and relations within the area.
4. Extract `tags.name` and `tags.website`.
5. Also check `contact:website`, `url`, and possibly `brand:website`.
6. Normalize results to `SourceLead`.

Example Overpass QL pattern:

```ql
[out:json][timeout:25];
area["name"="Dallas"]["boundary"="administrative"]->.searchArea;
(
  node["amenity"="cafe"](area.searchArea);
  way["amenity"="cafe"](area.searchArea);
  relation["amenity"="cafe"](area.searchArea);
);
out center tags 50;
```

Starter niche-to-OSM mapping:

| Niche | OSM Tags |
| --- | --- |
| Coffee Shops & Cafes | `amenity=cafe` |
| Dental Clinics | `amenity=dentist`, `healthcare=dentist` |
| Pizza Delivery Services | `cuisine=pizza`, `amenity=restaurant`, `amenity=fast_food` |
| Bakeries & Cake Shops | `shop=bakery` |
| Gyms & Fitness Centers | `leisure=fitness_centre`, `sport=fitness` |
| Auto Repair Shops | `shop=car_repair`, `craft=mechanic` |
| Plumbing Services | `craft=plumber` |
| Pharmacies | `amenity=pharmacy`, `shop=chemist` |
| Hair Salons | `shop=hairdresser` |
| Jewelry Stores | `shop=jewelry`, `shop=jewellery` |
| Supermarkets | `shop=supermarket` |

Limitations:

- OSM data can be incomplete.
- Websites are often missing.
- Category mapping needs tuning by niche.
- The public Overpass service should be used gently with limits and delays.

### Source 2: Geoapify Places API

Role:

- Optional API source for stable place search.
- Requires API key.
- Useful for category-based search and places within a city/bounding box.

Endpoint pattern:

```txt
https://api.geoapify.com/v2/places
```

Recommended flow:

1. Convert city/country to a boundary or coordinates using Geoapify geocoding.
2. Map niche to Geoapify categories.
3. Query places with `categories`, `filter`, `bias`, `limit`, and `apiKey`.
4. Normalize name and website fields when available.

Example:

```txt
https://api.geoapify.com/v2/places?categories=catering.cafe&filter=place:PLACE_ID&limit=50&apiKey=YOUR_API_KEY
```

### Source 3: Yelp Fusion API

Role:

- Optional API source for active local businesses.
- Requires Yelp Fusion API key.
- Useful for businesses with review presence.

Endpoint:

```txt
https://api.yelp.com/v3/businesses/search
```

Recommended query:

- `term`: niche
- `location`: `city, country`
- `limit`: small batch size
- Auth header: `Authorization: Bearer API_KEY`

Important limitation:

- Yelp's business search returns up to its documented result limits and may not return businesses without reviews.
- Respect Yelp terms and attribution requirements before shipping commercially.

### Source 4: Foursquare Places API

Role:

- Optional API source for POI discovery.
- Requires Foursquare API key.
- Good category and location support.

Endpoint:

```txt
https://api.foursquare.com/v3/places/search
```

Recommended query:

- `query`: niche
- `near`: `city, country`
- `limit`: 1-50
- `fields`: request only needed fields such as name, website, location, categories.
- Auth header: `Authorization: API_KEY`
- Include required `X-Places-Api-Version` header if required by current account/API version.

### Source 5: Manual Google Maps Visible Capture

Role:

- Manual capture only.
- Helpful when user is already browsing Google Maps.
- Not a bulk automation source.

Rules:

- User must manually open Google Maps and perform search.
- User must manually scroll if they want more visible results.
- Extension captures only visible cards/text/links already rendered.
- No auto-scroll loops.
- No hidden request scraping.
- No captcha bypass.
- No automated pagination.
- No extraction of private data.

Technical approach:

- Use `activeTab` plus `scripting.executeScript` after click.
- Content script reads visible result nodes from current DOM.
- Extract business name from visible labels/headings.
- Extract website only if a visible link/button URL is present.
- Store source as `googleMapsVisible`.

## 12. Website Email Extraction Strategy

### Pages To Check

For every business website, check these paths:

```txt
/
/contact
/contact-us
/about
/about-us
/support
/team
/privacy
/privacy-policy
```

### Extraction Regex

Use the required regex:

```js
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
```

### Extraction Steps

1. Normalize base website URL.
2. Build target URLs from known path list.
3. Fetch HTML where allowed.
4. Parse as text.
5. Decode common HTML entities.
6. Extract email matches using regex.
7. Also inspect `mailto:` links.
8. Normalize emails to lowercase.
9. Clean emails locally.
10. Save raw emails before Gemini validation for audit/debug.

### Local Cleaning Rules

Remove:

- Duplicates.
- `example@example.com`
- `test@test.com`
- `admin@example.com`
- Emails containing `example.com`, `example.org`, `example.net`.
- Placeholder names like `name@domain.com`, `yourname@`, `user@`, `email@`.
- File/image false positives such as values ending near `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.svg`, `.css`, `.js`.
- Invalid domains.
- Emails with spaces or malformed punctuation.

Prefer:

- Emails matching the business website domain.
- Functional business inboxes such as `hello@`, `info@`, `contact@`, `sales@`, `booking@`, `support@`.

Keep:

- Multiple valid emails in one lead.
- Public emails from different official domains if found on the website and not fake.

No email case:

- Store `emails: []`.
- Set internal status to `No Email Found`.
- Export blank `Emails` cell.

### CORS Handling

Attempt order:

1. Current visible page extraction using content script.
2. Extension service worker fetch for declared/allowed hosts.
3. Optional local helper fetch.
4. Mark `Fetch Failed` or `No Email Found`.

Do not attempt browser tricks to bypass CORS or access restrictions.

## 13. Gemini Validation Strategy

### Purpose

Gemini is used only to clean and validate emails that were already extracted from public pages.

Gemini must not:

- Guess emails.
- Invent emails.
- Create possible emails based on business name.
- Add any email that is not in `rawEmails`.

### Input

```json
{
  "businessName": "",
  "website": "",
  "rawEmails": [],
  "pageTextSample": ""
}
```

### Required Output

```json
{
  "businessName": "",
  "website": "",
  "emails": [],
  "primaryEmail": "",
  "status": ""
}
```

Allowed statuses:

```txt
Validated
No Email Found
Gemini Failed
```

### Prompt Template

```txt
You are cleaning extracted public business emails for a lead database.

Rules:
- Only return emails that are present in rawEmails.
- Do not guess, invent, complete, or create emails.
- Remove fake, placeholder, test, example, malformed, and file-related false positives.
- Prefer official business emails from the same domain as website.
- Keep multiple valid emails when they are public and relevant.
- If no valid email remains, return emails as [] and status as "No Email Found".
- Return strict JSON only. No markdown.

Input:
{
  "businessName": "{{businessName}}",
  "website": "{{website}}",
  "rawEmails": {{rawEmailsJson}},
  "pageTextSample": "{{pageTextSample}}"
}

Output schema:
{
  "businessName": "string",
  "website": "string",
  "emails": ["string"],
  "primaryEmail": "string",
  "status": "Validated | No Email Found | Gemini Failed"
}
```

### Post-Gemini Guardrail

Even after Gemini returns JSON, code must enforce:

```ts
const allowed = new Set(rawEmails.map(normalizeEmail));
validatedEmails = geminiEmails.filter(email => allowed.has(normalizeEmail(email)));
```

If Gemini returns an email not present in `rawEmails`, discard it.

If Gemini fails, times out, or returns invalid JSON:

- Keep locally cleaned emails.
- Set status to `Gemini Failed` if raw emails existed.
- Set status to `No Email Found` if no raw emails existed.

### Gemini API Notes

Use the Gemini standard content generation endpoint for non-interactive JSON cleanup. Store the API key in extension settings for MVP, but warn the user that browser-stored API keys are not a strong secret. For stronger key protection, route Gemini calls through the optional local helper server.

## 14. CSV Export Strategy

### File Name

```txt
jingle_leads_YYYY-MM-DD.csv
```

Use the user's local date.

### Columns

The CSV must include exactly:

```csv
Business Name,Website,Emails
```

No helper/internal columns.

### Email Cell

If multiple emails exist:

```csv
"hello@abccoffee.com, info@abccoffee.com"
```

If no email exists:

```csv
ABC Coffee Roasters,https://abccoffee.com,
```

### Escaping Rules

Escape fields when they contain:

- Comma
- Quote
- New line
- Carriage return

CSV escaping function:

```ts
function escapeCsvCell(value: string): string {
  const text = value ?? "";
  const mustQuote = /[",\r\n]/.test(text);
  const escaped = text.replace(/"/g, '""');
  return mustQuote ? `"${escaped}"` : escaped;
}
```

Export function:

```ts
function leadsToCsv(leads: Lead[]): string {
  const header = ["Business Name", "Website", "Emails"];
  const rows = leads.map(lead => [
    lead.businessName,
    lead.website,
    lead.emails.join(", ")
  ]);

  return [header, ...rows]
    .map(row => row.map(escapeCsvCell).join(","))
    .join("\r\n");
}
```

Download:

- Create a `Blob`.
- Create an object URL.
- Use `chrome.downloads.download`.
- Revoke object URL after download starts.

## 15. Settings Page

Settings fields:

- Gemini API Key
- Geoapify API Key optional
- Yelp API Key optional
- Foursquare API Key optional
- Daily lead limit
- Delay between requests
- Preferred lead source
- Enable/disable Gemini validation
- Enable/disable local helper
- Local helper URL

Validation:

- Daily lead limit default: `25`
- Daily lead limit minimum: `1`
- Daily lead limit maximum: `250` for MVP
- Delay default: `1500 ms`
- Delay minimum: `500 ms`
- Local helper default: `http://localhost:3789`

Security note in settings:

```txt
API keys stored in the extension are saved locally in Chrome storage. For stronger protection, use the optional local helper server and keep keys in a local .env file.
```

## 16. Jingle Creation Workflow - Phase 3

Phase 3 starts after lead collection. It should not block the Phase 1 MVP.

### Step 1: Pick Business

User selects one lead from the table.

Required lead fields:

- Business Name
- Website
- Emails

### Step 2: Business Description Generation

Input:

- Business name
- Website link
- Optional page text sample

Prompt:

```txt
Create a 10-15 line English business description for this company.

Business name: {{businessName}}
Website: {{website}}
Website text sample: {{pageTextSample}}

Rules:
- Mention the company name.
- Do not mention platform, CMS, website builder, plugins, or technology stack.
- Do not mention physical location.
- Do not include citations.
- Do not invent facts that are not supported by the website text.
- Write in clear commercial English.
```

Output saved internally:

```ts
interface BusinessDescription {
  leadWebsiteKey: string;
  description: string;
  createdAt: string;
  status: "Description Ready" | "Description Failed";
}
```

### Step 3: Jingle Lyrics Generation

Prompt:

```txt
Create custom commercial jingle copy for this business.

Business name: {{businessName}}
Business description: {{businessDescription}}

Return:
1. Three jingle concepts/hooks.
2. Voice recommendation.
3. Final jingle lyrics under 700 characters.
4. Vocal style.
5. Instrumental cues.
6. Outro.
7. Best 10-15 second trim section.

Rules:
- Keep the lyrics under 700 characters.
- Make it catchy and suitable for a local business ad.
- Do not mention unsupported claims.
- Do not use copyrighted song lyrics.
```

Status:

```txt
Lyrics Ready
```

### Step 4: AI Music Generation

MVP approach:

- Manual step.
- User copies lyrics into their chosen AI music tool.
- User stores status as `Music Generated`.
- User uploads or links generated MP3/WAV if Phase 4 storage exists.

## 17. Watermark Workflow - Phase 4

Manual MP3 to WAV tool:

```txt
https://cloudconvert.com/mp3-to-wav
```

Manual watermark tool:

```txt
https://theghostproduction.com/audio-watermark-tool/
```

Watermark text:

```txt
Made by Ganesh Sharma
```

Watermark rule:

```txt
Repeat watermark every 5 seconds.
```

Internal status fields:

```ts
interface AudioWorkflow {
  leadWebsiteKey: string;
  musicStatus: "Not Started" | "Lyrics Ready" | "Music Generated";
  conversionStatus: "Not Needed" | "Needs Conversion" | "Converted";
  watermarkStatus: "Not Started" | "Watermarked Preview Ready";
  finalAudioStatus: "Not Uploaded" | "Final Ready";
  watermarkedPreviewPathOrUrl: string;
  finalAudioPathOrUrl: string;
}
```

The extension should track status and links/files, but not automate third-party tools in the first version.

## 18. Payment Page Workflow - Phase 4

Product naming:

```txt
Custom Jingle for [Business Name]
```

Payment page description generation prompt:

```txt
Create 10 payment page description variations for selling a custom commercial jingle.

Business name: {{businessName}}
Business description: {{businessDescription}}
Jingle lyrics: {{jingleLyrics}}

Rules:
- Make each description clear and sales-focused.
- Mention that the buyer receives the unwatermarked final jingle.
- Mention full commercial rights.
- Do not make legal claims beyond commercial usage rights.
- Do not mention automated scraping or lead extraction.
```

Internal fields:

```ts
interface PaymentWorkflow {
  leadWebsiteKey: string;
  productName: string;
  selectedDescription: string;
  paymentLink: string;
  status: "Not Started" | "Description Ready" | "Payment Link Added";
}
```

The MVP should not directly create Gumroad/payment products unless the user later requests API integration and the provider terms allow it.

## 19. Email Draft Workflow - Phase 4

First version rule:

> Draft/review only. Do not auto-send bulk emails.

Prompt:

```txt
Create 10 cold email draft variations for selling a custom commercial jingle.

Business name: {{businessName}}
Business email: {{primaryEmail}}
Business description: {{businessDescription}}
Jingle preview link or attachment note: {{previewLink}}
Payment link: {{paymentLink}}

Required CTA:
Click here to remove the watermark and get full commercial rights.

Rules:
- Draft only. Do not send.
- Keep each email concise and professional.
- Mention the watermarked preview.
- Include the payment link naturally.
- Do not use deceptive claims.
- Do not pretend there was prior conversation.
- Do not imply endorsement.
```

Internal fields:

```ts
interface EmailDraftWorkflow {
  leadWebsiteKey: string;
  recipientEmail: string;
  subject: string;
  body: string;
  previewLink: string;
  paymentLink: string;
  status: "Draft Ready" | "Needs Review" | "Approved Manually";
}
```

The extension may generate downloadable `.eml` drafts in a later phase, but it must not send emails automatically in Version 1.

## 20. Folder Structure

Recommended VS Code workspace:

```txt
jingle-lead-extractor/
  README.md
  package.json
  docs/
    JINGLE_LEAD_EXTRACTOR_PRD_TECH_ARCHITECTURE.md
  extension/
    manifest.json
    popup/
      popup.html
      popup.css
      popup.js
    options/
      options.html
      options.css
      options.js
    background/
      background.js
    content/
      extractVisibleEmails.js
      googleMapsVisibleCapture.js
    shared/
      api/
        overpassClient.js
        geoapifyClient.js
        yelpClient.js
        foursquareClient.js
        geminiClient.js
      core/
        csv.js
        dailySelection.js
        dedupe.js
        emailExtractor.js
        fileParser.js
        leadMerger.js
        normalizeUrl.js
      storage/
        storage.js
      ui/
        renderCounters.js
        renderTable.js
  helper-server/
    package.json
    .env.example
    src/
      index.js
      routes/
        health.js
        extractEmails.js
      services/
        fetchWebsite.js
        extractEmailsFromHtml.js
      safety/
        validatePublicUrl.js
        limits.js
  tests/
    unit/
      csv.test.js
      emailExtractor.test.js
      normalizeUrl.test.js
      leadMerger.test.js
      dailySelection.test.js
    fixtures/
      sample-niches.txt
      sample-markets.csv
      sample-business-page.html
```

## 21. Build Roadmap

### Phase 1: Lead Extractor MVP

Goal:

- Build the minimum complete lead collection workflow.

Deliverables:

- MV3 extension skeleton.
- Popup dashboard.
- Options page.
- Niche upload.
- Market upload.
- Manual and auto daily selection.
- Overpass source.
- Lead normalization and duplicate merge.
- Website email extraction.
- Optional local helper fallback.
- Gemini validation.
- Results table and counters.
- CSV export with exact required columns.
- Clear data.

Recommended implementation order:

1. Scaffold extension files.
2. Implement storage wrapper.
3. Implement file parsers.
4. Implement daily selection.
5. Implement URL normalization and lead merge.
6. Implement CSV export.
7. Implement popup UI.
8. Implement Overpass client.
9. Implement email extractor.
10. Implement optional helper server.
11. Implement Gemini validation.
12. Add tests and manual QA.

### Phase 2: Better Lead Sources

Goal:

- Improve lead quantity and quality.

Deliverables:

- Geoapify API client.
- Yelp API client.
- Foursquare API client.
- Manual Google Maps visible capture.
- Source-specific error handling.
- API key validation status in settings.

### Phase 3: Jingle Workflow

Goal:

- Turn a lead into jingle-ready creative assets.

Deliverables:

- Lead detail panel.
- Business description generation.
- Jingle lyrics generation.
- Store generated content per lead.
- Status tracking.

### Phase 4: Watermark, Payment, Email Draft

Goal:

- Track audio preview, payment page, and reviewed outreach draft.

Deliverables:

- Audio workflow tracking.
- Watermark checklist.
- Payment page descriptions.
- Payment link storage.
- Email draft generation.
- Draft-only export/review flow.

## 22. Security and Safety Rules

### Data Collection Rules

- Collect only public business data.
- Do not collect private profiles or personal hidden data.
- Do not scrape behind login.
- Do not bypass captcha.
- Do not bypass paywalls.
- Do not use hidden/internal Google Maps endpoints.
- Do not auto-scroll Google Maps.
- Do not perform aggressive parallel requests.
- Do not guess emails.
- Do not generate fake emails.
- Do not send spam.

### API Rules

- Respect source API terms.
- Use official APIs where available.
- Use rate limits and delays.
- Store only needed fields.
- Keep source-specific raw data minimal.

### Email Rules

- Only save emails found in page content, visible links, or official API data.
- Gemini output must be constrained to raw extracted emails.
- If no email is found, leave email blank.

### API Key Rules

- API keys in Chrome storage are convenient but not highly secret.
- Do not log API keys.
- Do not export API keys.
- Prefer local helper `.env` for stronger key handling in later versions.

### Local Helper Rules

- Bind to localhost only.
- Validate URLs.
- Block private networks and internal hosts.
- Limit redirects, size, and timeouts.
- Do not execute remote scripts.
- Do not act as a general browsing proxy.

## 23. Known Limitations

- OSM/Overpass may not have complete business websites.
- Some business websites may not publish email addresses.
- Some emails are images or contact forms and cannot be extracted with regex.
- Some sites block fetches or require JavaScript rendering.
- Gemini can fail or return invalid JSON, so code guardrails are required.
- Chrome extension storage has practical size limits.
- API keys stored in the extension can be inspected by a determined local user.
- Yelp, Geoapify, and Foursquare terms and pricing may change.
- Google Maps visible capture can break if page DOM changes.
- The MVP does not create jingles, payment products, or send emails automatically.

## 24. Testing Plan

### Unit Tests

Test these modules:

- `fileParser`
  - TXT niches.
  - CSV markets.
  - Blank lines.
  - Duplicate removal.
- `dailySelection`
  - Same date gives same pair.
  - Different date rotates.
  - Handles empty lists gracefully.
- `normalizeUrl`
  - Lowercase host.
  - Remove trailing slash.
  - Ignore protocol.
  - Remove `www`.
  - Remove tracking query parameters.
- `leadMerger`
  - Duplicate website merge.
  - Email merge.
  - Blank website fallback dedupe.
- `emailExtractor`
  - Regex extraction.
  - `mailto:` extraction.
  - Placeholder removal.
  - File false-positive removal.
  - Same-domain preference.
- `csv`
  - Exact header.
  - Comma escaping.
  - Quote escaping.
  - Newline escaping.
  - Multiple emails in one cell.

### Integration Tests

- Mock Overpass response to lead list.
- Mock website HTML to extracted emails.
- Mock Gemini response to validated emails.
- Mock Gemini hallucinated email and verify it is discarded.
- Mock local helper success and failure.
- Verify storage writes.

### Manual Chrome Extension Tests

1. Load unpacked extension.
2. Upload sample niche file.
3. Upload sample market file.
4. Select manual niche and market.
5. Run Overpass search.
6. Confirm lead rows appear.
7. Extract emails from a known public test page.
8. Validate with Gemini using a real key.
9. Export CSV.
10. Confirm CSV columns are exactly:

```csv
Business Name,Website,Emails
```

### Safety Tests

- Confirm no Google Maps auto-scroll exists.
- Confirm no captcha bypass code exists.
- Confirm Gemini cannot add emails not present in raw input.
- Confirm local helper rejects private IPs.
- Confirm local helper rejects `file://`, `ftp://`, and internal hostnames.
- Confirm bulk email sending does not exist.

## 25. First MVP Scope

### Must Build

- Chrome Extension MV3.
- Popup dashboard.
- Options page.
- Niche upload.
- Market upload.
- Manual niche/market selection.
- Auto daily selection.
- Overpass source.
- Basic OSM niche mapping.
- Lead table.
- `chrome.storage.local` persistence.
- Duplicate website handling.
- Website email extraction.
- Local email cleanup.
- Gemini validation with strict guardrail.
- CSV export with exact columns.
- Clear data.

### Should Build

- Optional local helper server for website email extraction fallback.
- Request delay handling.
- Daily lead limit.
- Basic error messages in UI.
- Counters.

### Not In MVP

- Geoapify.
- Yelp.
- Foursquare.
- Google Maps capture.
- Jingle lyrics generation.
- Audio conversion.
- Watermark automation.
- Payment product creation.
- Email sending.

### MVP Acceptance Criteria

The MVP is acceptable when:

- User can upload the two input files.
- User can select or auto-select a daily niche/market pair.
- User can run Overpass search.
- Leads are saved locally.
- Duplicate websites are merged.
- Emails are extracted from public website pages when available.
- Gemini validation never adds emails outside `rawEmails`.
- Results table displays leads and counters.
- Exported CSV filename matches `jingle_leads_YYYY-MM-DD.csv`.
- Exported CSV has exactly `Business Name, Website, Emails`.
- Empty email leads export with blank email cell.
- No code bypasses captcha, performs aggressive Google Maps scraping, guesses emails, or sends bulk outreach.

## 26. Development Setup For Beginners

### VS Code Setup

Recommended extensions:

- ESLint
- Prettier
- JavaScript and TypeScript Nightly optional

Recommended root scripts:

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "helper:dev": "node helper-server/src/index.js"
  }
}
```

### Load Extension Locally

1. Open Chrome.
2. Go to `chrome://extensions`.
3. Enable Developer mode.
4. Click `Load unpacked`.
5. Select the `extension/` folder.
6. Pin `Jingle Lead Extractor`.
7. Open the popup.

### Run Optional Helper

```bash
cd helper-server
npm install
npm run dev
```

Health check:

```txt
http://localhost:3789/health
```

## 27. Reference Links

Official and primary references used for this architecture:

- Chrome storage API: https://developer.chrome.com/docs/extensions/reference/api/storage
- Chrome cross-origin network requests: https://developer.chrome.com/docs/extensions/develop/concepts/network-requests
- Chrome content scripts: https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts
- Chrome activeTab permission: https://developer.chrome.com/docs/extensions/develop/concepts/activeTab
- Gemini API reference: https://ai.google.dev/api
- Overpass API on OpenStreetMap Wiki: https://wiki.openstreetmap.org/Overpass_API
- Overpass QL docs: https://osmlab.github.io/learnoverpass/en/docs/
- Geoapify Places API: https://apidocs.geoapify.com/docs/places/
- Yelp Fusion Business Search: https://docs.developer.yelp.com/reference/v3_business_search
- Foursquare Places API overview: https://docs.foursquare.com/developer/reference/places-api-overview
- Foursquare Place Search: https://docs.foursquare.com/developer/reference/place-search


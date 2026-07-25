# Jingle Lead Extractor

Jingle Lead Extractor is a Chrome Extension Manifest V3 tool for collecting local business leads for custom jingle outreach.

It helps you upload niche and market files, choose a daily target, find businesses from API-based sources, extract public business emails from websites, validate emails with Gemini, remove duplicates, and export a clean CSV.

## Main Output

The final CSV columns are exactly:

```csv
Business Name,Website,Emails
```

No source, niche, market, status, dates, or helper fields are included in the exported CSV.

## Features

- Niche file upload
- Market file upload
- Daily niche + market selection
- Overpass API business finder
- Geoapify optional source
- Yelp optional source
- Foursquare optional source
- Manual Google Maps visible capture
- Website email extractor
- Multiple email extraction
- Gemini validation
- Business Description Generator for jingle workflow preparation
- Jingle Lyrics Generator with concepts, lyrics, and music direction
- Audio Workflow Manager for MP3, WAV, watermark, and final audio tracking
- Payment Page + Gumroad Manager
- Duplicate removal
- CSV export
- Local storage
- Optional local helper server for CORS-blocked websites

## Safety Rules

- No captcha bypass
- No aggressive scraping
- No fake emails
- No hidden/private data collection
- Manual Google Maps mode only reads visible results
- No bulk auto-sending
- Website extraction checks public pages only
- Gemini must not invent emails
- Jingle lyrics must be original and must not copy famous jingles or copyrighted lyrics
- Audio generation, conversion, and watermarking are manual unless official APIs are connected
- Gumroad/payment page creation is manual unless an official API is connected

## Installation

1. Open VS Code.
2. Open the `jingle-lead-extractor` project folder.
3. Open Chrome.
4. Go to `chrome://extensions`.
5. Enable `Developer Mode`.
6. Click `Load unpacked`.
7. Select the `jingle-lead-extractor` folder.
8. Pin the extension from the Chrome toolbar.

## First Setup

1. Open the extension popup.
2. Click `Open Settings`.
3. Add a Gemini API key if you want email validation.
4. Add Geoapify, Yelp, or Foursquare API keys if you want those sources.
5. Set daily lead limit and delay if needed.
6. Click `Save Settings`.

Overpass API Free does not require an API key.

## Niche File Format

Use TXT or CSV with one niche per line:

```txt
Coffee Shops & Cafes
Dental Clinics
Bakeries & Cake Shops
```

## Market File Format

Recommended format is `Country,City`:

```csv
USA,Dallas
Canada,Toronto
United Kingdom,London
```

The parser also accepts `City,Country` for common countries:

```csv
Dallas,USA
Toronto,Canada
London,United Kingdom
```

## First Test

Use:

```txt
Niche: Coffee Shops & Cafes
Market: Dallas, USA
Source: Overpass API Free
```

Steps:

1. Upload the niche file.
2. Upload the market file.
3. Select `Coffee Shops & Cafes`.
4. Select `Dallas, USA`.
5. Select `Overpass API Free`.
6. Click `Start Search`.

## How To Extract Emails

1. Run a business search or capture visible Google Maps results.
2. Click `Extract Emails For Saved Leads`.
3. Wait for progress messages in the popup.
4. Check the results table.

The extractor checks public homepage/contact/about/support/team/privacy pages. It does not log in, bypass captcha, or guess emails.

## How To Validate With Gemini

1. Open Settings.
2. Add your Gemini API key.
3. Enable Gemini validation.
4. Save settings.
5. Return to the popup.
6. Click `Validate With Gemini`.

Gemini can only keep or remove emails already found by the extractor. The extension filters Gemini output again locally so invented emails are discarded.

## Phase 2: Business Description Generator

The popup includes a `Jingle Workflow` card for the first jingle creation step.

1. Run a lead search or import/capture leads.
2. Make sure the lead has a website.
3. Add a Gemini API key in Settings.
4. Select a lead in the `Jingle Workflow` dropdown.
5. Click `Generate Business Description`.
6. Review the generated description in the textarea.
7. Click `Copy Description` when you want to use it for jingle lyrics.

The extension fetches public homepage/about/services/contact text where possible, sends that context to Gemini, and saves the generated description inside the lead record in `chrome.storage.local`.

Business descriptions are internal workflow data only. The main CSV export still includes exactly:

```csv
Business Name,Website,Emails
```

If browser fetch is blocked by CORS, paste public website copy into `Manual Website Notes` and generate again.

## Phase 2: Jingle Lyrics Generator

After a business description is ready, the `Jingle Workflow` card can generate original lyrics and production direction for that lead.

1. Select a lead in the `Jingle Workflow` dropdown.
2. Confirm the business description is present.
3. Click `Generate Jingle Lyrics`.
4. Gemini creates 3 jingle concepts, selects the strongest commercial option, and returns final lyrics under 700 characters.
5. Review the voice type, vocal style, instrumental cues, outro, and best 10-15 second trim section.
6. Click `Copy Jingle Lyrics` when you are ready to use the lyrics in an AI music tool.

The extension stores jingle concepts and lyrics inside the lead record in `chrome.storage.local`. This data is internal only and is not included in the main CSV export.

The next workflow step is manual or API-based music creation, then MP3/WAV conversion and audio watermark tracking.

## Phase 3: Audio Workflow Manager

After jingle lyrics are ready, the `Audio Workflow` card helps track manual audio production.

1. Select a lead in the `Jingle Workflow` dropdown.
2. Review the jingle lyrics in the audio preview box.
3. Click `Copy Lyrics`.
4. Click `Open AI Studio Prompts`.
5. Generate and download the MP3 manually.
6. Paste the MP3 file link or local note.
7. Click `Open MP3 to WAV Converter`.
8. Convert the MP3 to WAV and paste the WAV note/link.
9. Click `Open Audio Watermark Tool`.
10. Add watermark text: `Made by Ganesh Sharma`.
11. Set repeat to every `5` seconds.
12. Paste the watermarked preview note/link.
13. Paste the final unwatermarked audio note/link when ready.
14. Use the status buttons to mark `MP3 Created`, `WAV Converted`, `Watermark Added`, or `Final Audio Ready`.
15. Click `Save Audio Workflow`.

This manager does not upload files, click through third-party tools, bypass logins, or generate audio automatically. It stores workflow notes and statuses inside the lead record only.

## Phase 4: Payment Page + Gumroad Manager

After the final audio is ready, the `Payment Workflow` card helps prepare and track a Gumroad or payment-page product.

1. Select a lead in the `Jingle Workflow` dropdown.
2. Click `Generate Payment Draft`.
3. Review or edit the product title.
4. Review or edit the payment page description.
5. Set the price and currency.
6. Click `Copy Product Title`.
7. Click `Copy Payment Description`.
8. Click `Open Gumroad`.
9. Create the product manually in Gumroad or another payment platform.
10. Upload the final unwatermarked audio manually.
11. Paste the Gumroad/payment link back into the extension.
12. Click `Mark Payment Link Ready`.

If a Gemini API key is saved and the lead has a business description plus jingle lyrics, the extension can generate a more tailored payment description. If Gemini is missing or fails, it uses a safe local template.

This manager does not automate Gumroad login, product creation, uploads, captcha, or checkout. It only prepares and stores product title, description, price, payment link, notes, and status.

## How To Export CSV

Click `Export CSV`.

The downloaded file name is:

```txt
jingle_leads_YYYY-MM-DD.csv
```

The columns are exactly:

```csv
Business Name,Website,Emails
```

## Manual Google Maps Capture

Manual mode is intentionally limited and safe:

1. Open Google Maps manually.
2. Search manually, for example `Coffee Shops in Dallas USA`.
3. Wait for visible results.
4. Open the extension popup.
5. Click `Capture Visible Google Maps Results`.

The extension only reads visible text and visible links already on the page. It does not auto-scroll, click hidden buttons, bypass captcha, or use hidden Google endpoints.

## Optional Local Helper Server

Some websites block browser fetch due to CORS. The optional local helper server can fetch public website pages from your computer and return extracted emails.

Run:

```bash
cd server
npm install
npm start
```

Server URL:

```txt
http://localhost:8787
```

Endpoint:

```http
POST /extract-emails
```

Example request:

```json
{
  "businessName": "ABC Coffee",
  "website": "https://abccoffee.com"
}
```

## Known Limitations

- Overpass data may be incomplete.
- Not every business has a website.
- Not every website publishes email addresses.
- Some websites block browser fetch.
- Yelp may not provide official business websites.
- Some APIs require free-tier or paid API keys.
- Manual Google Maps capture depends on the currently visible layout.
- CORS-blocked websites may require the local helper server.

## Troubleshooting

### Extension Not Loading

- Confirm you selected the `jingle-lead-extractor` folder, not the parent folder.
- Confirm `manifest.json` exists at the selected folder root.
- Confirm the icon files exist in `assets/`.

### Popup Blank

- Open `chrome://extensions`.
- Click `Errors` under the extension.
- Reload the extension after fixing any syntax or permission errors.

### No Businesses Found

- Try another city or niche.
- Try another lead source.
- Overpass data may not include websites for that market.

### No Emails Found

- The website may only have a contact form.
- Try the local helper server if browser fetch is blocked.
- Some emails may be images and not extractable as text.

### CORS Failed

- Start the local helper server:

```bash
cd server
npm install
npm start
```

Then retry email extraction.

### Gemini Key Missing

- Open Settings.
- Paste the Gemini API key.
- Enable Gemini validation.
- Save settings.

### CSV Not Downloading

- Confirm the extension has the `downloads` permission.
- Check Chrome download prompts.
- Try reloading the extension.

### Manual Maps Capture Not Working

- Make sure the active tab is Google Maps.
- Search manually first.
- Wait for visible results to load.
- If a verification page appears, solve it manually or use API sources.

## Testing Checklist

Test 1: Load extension successfully.

Test 2: Upload niche file.

Test 3: Upload market file.

Test 4: Auto select today.

Test 5: Run Overpass search.

Test 6: Extract emails for saved leads.

Test 7: Validate with Gemini.

Test 8: Generate a business description for one saved lead.

Test 9: Generate jingle lyrics for a lead with a business description.

Test 10: Copy jingle lyrics.

Test 11: Save audio workflow notes.

Test 12: Mark MP3 Created.

Test 13: Mark WAV Converted.

Test 14: Mark Watermark Added.

Test 15: Mark Final Audio Ready.

Test 16: Generate payment draft.

Test 17: Copy payment product title and description.

Test 18: Open Gumroad.

Test 19: Paste payment link and mark Payment Link Ready.

Test 20: Export CSV.

Test 21: Manual Google Maps visible capture.

Test 22: Clear leads.

## Future Phase: Jingle Workflow

Later phases can add:

- Pick a lead.
- Use AI Studio Prompt 3 for sales emails and payment descriptions.
- Draft outreach email for manual review.

The MVP does not auto-send emails.

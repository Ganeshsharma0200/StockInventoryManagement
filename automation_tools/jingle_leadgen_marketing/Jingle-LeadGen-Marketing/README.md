# Jingle Lead Generation Automation

Ye safe/API-based lead system tumhare jingle-selling business ke liye daily businesses collect karta hai.

Lead workflow:

1. Daily ek niche select hota hai.
2. Daily ek country/city market select hota hai.
3. Default source free Overpass/OpenStreetMap hai. Google Places tabhi use hoga jab tum `--source google` pass karoge.
4. Har official website ke homepage/contact/about/support/team/privacy pages fetch hote hain.
5. Regex se actually found emails extract hote hain. Fake/placeholder/no-reply emails remove hote hain.
6. Optional Gemini cleaning only regex-found emails ko validate karta hai; guessed email kabhi save nahi hoti.
7. NumPy random niche/market selection handle karta hai.
8. No-email businesses are skipped and not added to the sheet.
9. Output visible columns exactly: `Business Name | Website | Emails`.

## Setup

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Then `.env` me keys add karo:

- `GOOGLE_PLACES_API_KEY` optional, but best quality for local businesses
- `GEMINI_API_KEY` optional for lead cleaning, required for jingle asset generation
- optional Google Sheet settings

Free fallback ke liye Overpass/OpenStreetMap key ki zaroorat nahi hoti.

Default free-map source:

```text
DEFAULT_LEAD_SOURCE=overpass
```

## Google Sheet Setup

1. Google Cloud me service account banao.
2. Google Sheets API enable karo.
3. Service account JSON key download karo.
4. Google Sheet create karo.
5. Sheet ko service account email ke saath share karo.
6. `.env` me add karo:

```text
GOOGLE_SHEET_ID=your_sheet_id
GOOGLE_SHEET_TAB=Leads
GOOGLE_SERVICE_ACCOUNT_FILE=D:\path\to\service-account.json
```

The script creates/uses:

- `Leads` tab: `Business Name | Website | Emails`
- `Lead Helper Log` tab: niche, market, source, status, date

## First Safe Run

GUI start karne ke liye:

```powershell
python -m jingle_automation.gui
```

Windows me double-click ke liye:

```text
start_gui.bat
```

First test niche and market:

```powershell
python -m jingle_automation collect-leads --source overpass --niche "Coffee Shops & Cafes" --city "Dallas" --country "United States" --region-code US --limit 10
```

Google Places version:

```powershell
python -m jingle_automation collect-leads --source google --niche "Coffee Shops & Cafes" --city "Dallas" --country "United States" --region-code US --limit 50
```

Random niche + random outside-country market, 50 businesses:

```powershell
python -m jingle_automation collect-leads --random-niche --random-market --limit 50
```

Daily rotating niche + market:

```powershell
python -m jingle_automation collect-leads --auto-market --limit 50
```

Gemini cleaning enable karne ke liye:

```powershell
python -m jingle_automation collect-leads --auto-market --limit 50 --use-gemini-cleaning
```

Gemini model capacity and safe usage notes are documented in `docs/gemini-capabilities.md`.

Next step, generate business descriptions, jingle lyrics, and sales emails from saved leads:

```powershell
python -m jingle_automation generate-assets --input output/leads.csv --output output/jingle_assets.csv --limit 3
```

GUI me same work ke liye `Generate Jingle Assets` button use karo.

AI Studio manual prompt workflow:

```powershell
python -m jingle_automation export-ai-studio-prompts --input output/leads.csv --output-dir output/ai_studio_prompts --limit 1
```

Then open:

```text
https://aistudio.google.com/prompts/new_chat
```

GUI me `Export AI Studio Prompts` and `Open AI Studio` buttons use karo.

Optional desktop paste helper for AI Studio:

```powershell
python -m jingle_automation paste-ai-studio --prompt-file "output\ai_studio_prompts\YOUR_LEAD_FOLDER\01_prompt_business_description.txt"
```

To paste and submit automatically:

```powershell
python -m jingle_automation paste-ai-studio --prompt-file "output\ai_studio_prompts\YOUR_LEAD_FOLDER\01_prompt_business_description.txt" --submit --submit-mode both
```

Submit modes:

- `ctrl-enter`: only presses Ctrl+Enter
- `click`: only clicks the estimated Run button area
- `both`: presses Ctrl+Enter, then clicks the estimated Run button area

If the Run button position is different on your screen, pass exact coordinates:

```powershell
python -m jingle_automation paste-ai-studio --prompt-file "output\ai_studio_prompts\YOUR_LEAD_FOLDER\01_prompt_business_description.txt" --submit --submit-mode click --run-click-x 1500 --run-click-y 880
```

This uses OpenCV screen-stability checks plus desktop automation. Make sure you are already signed in to AI Studio. Move the mouse to a screen corner to trigger PyAutoGUI failsafe if it starts clicking the wrong place.

Sirf websites collect karna ho, email scan nahi:

```powershell
python -m jingle_automation collect-leads --auto-market --limit 50 --skip-email-finder
```

## Output

- `output/leads.csv`: exact visible columns only
- `output/leads.xlsx`: Excel file with visible `Leads` sheet and hidden helper log
- `output/lead_helper_log.csv`: status/debug helper data
- Google Sheet `Leads` tab if configured

## Duplicate Avoidance

Before adding a row, the script checks existing local CSV and configured Google Sheet rows:

- same website is skipped
- same business name + website is skipped
- missing website is skipped
- website failure is skipped
- no-email businesses are skipped and are not added to the sheet

## Daily Scheduling

Windows Task Scheduler command:

```powershell
powershell.exe -ExecutionPolicy Bypass -Command "cd 'D:\my learning\jingle'; .\.venv\Scripts\Activate.ps1; python -m jingle_automation collect-leads --auto-market --limit 50"
```

Linux/macOS cron for 9:00 AM:

```cron
0 9 * * * cd "/path/to/jingle" && . .venv/bin/activate && python -m jingle_automation collect-leads --auto-market --limit 50
```

## Important

Cold email me spam risk hota hai. Start with 20 reviewed leads/day, public business emails only, clear opt-out line, and accurate messaging. Browser auto-clicking Google Maps is intentionally not used because APIs are more reliable and safer.

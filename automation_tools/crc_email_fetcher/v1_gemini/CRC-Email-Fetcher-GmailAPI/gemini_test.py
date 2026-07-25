# gemini_test.py
import os, json
# 1) Try env var first, fallback to config.json
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    try:
        cfg = json.load(open("config.json"))
        api_key = cfg.get("gemini_api_key")
    except Exception:
        api_key = None

if not api_key:
    raise SystemExit("GEMINI_API_KEY not set in env or config.json")

# set env var for the client (client libraries use GEMINI_API_KEY)
os.environ["GEMINI_API_KEY"] = api_key

# 2) Call Gemini via library
from google import genai   # official client (google-genai)
client = genai.Client()    # picks GEMINI_API_KEY automatically

resp = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="Extract a 1-sentence summary: 'Hello from test' and return only text."
)

print("== RAW RESPONSE ==")
print(resp.text)   # should print output from Gemini

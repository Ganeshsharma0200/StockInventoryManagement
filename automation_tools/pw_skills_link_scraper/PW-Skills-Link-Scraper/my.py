import pandas as pd
import requests
import os
from tkinter import filedialog, Tk

# GUI for file selection
root = Tk()
root.withdraw()
file_path = filedialog.askopenfilename(
    title="Select your CSV file",
    filetypes=(("CSV Files", "*.csv"),)
)

if not file_path:
    print("❌ No file selected.")
    exit()

# Detect URL column
df = pd.read_csv(file_path)
url_column = None

for col in df.columns:
    if str(col).strip().lower() in ['url', 'link', 'website']:
        url_column = col
        break

if not url_column:
    print("❌ Could not find URL column. Use header 'URL', 'Link' or 'Website'.")
    exit()

# Function to shorten using TinyURL
def shorten_url(url):
    try:
        response = requests.get(f"https://tinyurl.com/api-create.php?url={url}")
        if response.status_code == 200:
            return response.text
        else:
            print(f"❌ Error shortening: {url}")
            return "ERROR"
    except Exception as e:
        print(f"❌ Exception: {e}")
        return "ERROR"

# Add shortened links
df['Shortened_Link'] = df[url_column].apply(shorten_url)

# Save to new CSV
base_name = os.path.splitext(file_path)[0]
output_file = base_name + "_shortened.csv"
df.to_csv(output_file, index=False)

print("✅ Done! Output file saved at:\n" + output_file)

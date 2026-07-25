import requests

# Example: Replace with the actual URL of the raw file from the Replit project
file_url = 'https://replit.com/@benkumar669/DataDesignIntelligence#.git'

# Output filename
output_filename = 'file.txt'

# Fetch and save
response = requests.get(file_url)

if response.status_code == 200:
    with open(output_filename, 'wb') as f:
        f.write(response.content)
    print(f"Downloaded successfully as {output_filename}")
else:
    print(f"Failed to download. Status code: {response.status_code}")

# Jingle Lead Extractor Local Helper Server

## What This Server Does

Some business websites block Chrome Extension browser fetch because of CORS. This optional helper fetches public website pages locally and extracts emails that are actually present in page content.

It does not guess emails, create fake emails, bypass captcha, log in, or access private pages.

## Install Command

```bash
cd server
npm install
```

## Start Command

```bash
npm start
```

The server runs on:

```txt
http://localhost:8787
```

## API Endpoint

```http
POST /extract-emails
Content-Type: application/json
```

## Example Request

```json
{
  "businessName": "ABC Coffee",
  "website": "https://abccoffee.com"
}
```

## Example Response

```json
{
  "businessName": "ABC Coffee",
  "website": "https://abccoffee.com",
  "emails": ["hello@abccoffee.com"],
  "primaryEmail": "hello@abccoffee.com",
  "status": "Email Found",
  "pagesChecked": ["https://abccoffee.com", "https://abccoffee.com/contact"],
  "errors": []
}
```

## Chrome Extension Fallback

The extension calls:

```txt
http://localhost:8787/extract-emails
```

when browser fetch fails and local fallback is enabled.

## Safety Note

- Checks only homepage and common contact/about/support/privacy pages.
- Uses reasonable delay between page requests.
- Does not run remote JavaScript.
- Does not bypass captcha or login pages.
- Rejects private/local network target URLs.

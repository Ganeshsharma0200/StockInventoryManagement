# LearnFun Kids

Static-first MVP for the kids education website described in `sites.pdf`.

## Stack

- React + Vite
- React Router DOM
- React Helmet Async
- Lucide icons
- jsPDF for worksheet PDF downloads

## Features

- Home page with search shortcuts, class cards, worksheets, tools, stories and blog links
- Worksheet listing, filters, detail pages, printable previews and PDF download generation
- Quiz listing and quiz runner with score, retry and answer review
- AI quiz generator powered by Gemini through `/api/generate-quiz`
- Learning tools: multiplication table, maths quiz, spelling quiz, Hindi varnamala, GK quiz and typing practice
- Stories with morals, new words and questions
- Blog/study pages with FAQ sections
- About, contact, privacy policy, terms and disclaimer pages
- `robots.txt`, `sitemap.xml` and Vercel SPA rewrite

## Run

Create a `.env` file if you want AI question generation:

```bash
GEMINI_API_KEY=your_google_ai_studio_key_here
GEMINI_MODEL=gemini-2.5-flash-lite
```

`gemini-2.5-flash-lite` is the default because it is the current low-latency, budget-friendly Gemini Lite model. You can change `GEMINI_MODEL` later without touching the React code.

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

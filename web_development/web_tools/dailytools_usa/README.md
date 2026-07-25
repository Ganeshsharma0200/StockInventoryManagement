# DailyTools USA

Fast, free tools for everyday American life. This Next.js App Router project implements ten public utility tools with SEO-friendly pages, typed data, deterministic calculations, legal pages, sitemap, robots, and deployment documentation.

## Technology stack

- Next.js App Router, React, TypeScript, Tailwind CSS
- Zod validation
- Lucide React icons
- Vitest for calculation tests
- Playwright for essential flows
- Optional Vercel Analytics and ad placeholders

## Prerequisites

- Node.js 20 or newer
- npm

## Installation

```bash
npm install
```

## Environment configuration

Copy `.env.example` into `.env.local` for local secrets. Do not commit real secrets.

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SITE_NAME="DailyTools USA"
WEATHER_API_KEY=
WEATHER_API_BASE_URL=
NEXT_PUBLIC_GA_MEASUREMENT_ID=
NEXT_PUBLIC_VERCEL_ANALYTICS_ENABLED=false
NEXT_PUBLIC_ADS_ENABLED=false
CONTACT_EMAIL=
```

Weather lookup is intentionally fail-soft until a real server-side provider is configured. The weather page does not invent live weather data.

## Local development

```bash
npm run dev
```

Open `http://localhost:3000`.

## Test and quality commands

```bash
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run build
```

## Implemented pages

- `/`
- `/weather-what-to-wear`
- `/paycheck-calculator`
- `/package-tracking`
- `/road-trip-gas-calculator`
- `/tip-tax-bill-split`
- `/internet-quality-checker`
- `/us-time-zone-planner`
- `/hourly-wage-calculator`
- `/food-expiration-checker`
- `/recipe-substitute-finder`
- `/about`
- `/contact`
- `/privacy-policy`
- `/terms`
- `/disclaimer`

## Data update process

- Tool registry and page content live in `data/tools.ts`.
- Food storage guidance lives in `data/food-storage-data.ts`; review source URLs and `reviewedAt` values before release.
- Carrier patterns live in `data/carriers.ts`; keep official tracking URLs allowlisted.
- Ingredient substitutes live in `data/ingredient-substitutes.ts`; add warnings for baking-sensitive substitutions.

## Tax data warning

The paycheck calculator uses a simplified 2026 estimate model. Before production tax positioning, verify federal brackets, FICA wage bases, and state rules against official sources, record reviewed dates, and add known-example tests. Do not silently reuse old tax data for a new year.

## API provider replacement

Weather integration is isolated in `lib/services/weather-provider.ts`. Replace the adapter implementation when a provider is selected and keep API keys server-side only.

## Vercel deployment

1. Push the repository to GitHub.
2. Import the project in Vercel.
3. Add environment variables from `.env.example`.
4. Run the production build.
5. Connect a custom domain in Vercel project settings.
6. Configure registrar DNS records as instructed by Vercel.

## Folder structure

- `app/` routes, metadata, sitemap, robots, manifest
- `components/` layout, tool shell, shared UI
- `features/tools/` interactive client widgets
- `data/` typed static datasets
- `lib/calculations/` deterministic calculation modules
- `lib/services/` external provider adapters
- `tests/` unit and E2E tests

## License

Private MVP project. Add a production license before public redistribution.

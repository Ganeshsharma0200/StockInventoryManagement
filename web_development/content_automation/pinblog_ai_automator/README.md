# PinBlog AI Automator MVP

PinBlog AI Automator is a Next.js MVP that generates SEO blog posts with Gemini, publishes them to Blogger, creates Pinterest Pins that link back to the Blogger post URL, and tracks the full automation flow with logs and retry support.

## Stack

- Next.js App Router
- React + TypeScript
- Tailwind CSS + shadcn-style local components
- Supabase Auth + Supabase PostgreSQL
- Prisma ORM
- Gemini API
- Blogger API
- Pinterest API
- Vercel Cron

## Quick Start

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run dev
```

Open `http://localhost:3000`.

## Database

The Supabase SQL schema is available at `pinblog_ai_automator_schema.sql`.

For Prisma:

```bash
npm run prisma:migrate
```

For production:

```bash
npm run prisma:deploy
```

## Cron

Vercel Cron is configured in `vercel.json`.

```text
9:00 AM IST = 3:30 AM UTC
Cron expression = 30 3 * * *
Route = /api/cron/daily-post
```

## Deployment

1. Create a Supabase project.
2. Run the SQL schema or Prisma migrations.
3. Configure Google OAuth and enable Blogger API.
4. Configure Pinterest OAuth with `boards:read`, `pins:read`, and `pins:write`.
5. Add all `.env.example` values to Vercel.
6. Deploy to Vercel.
7. Verify `/api/cron/daily-post` is protected by `CRON_SECRET`.


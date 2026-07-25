# AI Finance Platform

A production-ready, full-stack AI-powered personal and work finance management platform built with React 19, Next.js 15, and intelligent automation.

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Features

### 🔐 Authentication & Security
- Clerk authentication with Email/OAuth support
- Secure user sessions and protected routes
- Account-level data isolation

### 💰 Financial Management
- **Multiple Accounts**: Create and manage personal, work, and savings accounts
- **Transactions**: Add, edit, delete income and expenses
- **Categories**: Pre-defined and custom categories
- **Recurring Transactions**: Automated cron jobs for recurring transactions
- **Budget Management**: Monthly budget setup with alerts

### 📊 Analytics
- Dashboard with real-time statistics
- Income vs Expense charts
- Category-wise expense breakdowns
- Date-range filtering

### 🤖 AI Features
- **Receipt Scanner**: Upload images for automatic transaction extraction
- **Financial Insights**: AI-generated monthly recommendations

### ⚙️ Automation
- Daily recurring transaction processing
- Budget alert emails
- Monthly financial reports

## Tech Stack

- **Frontend**: React 19, Next.js 15, Tailwind CSS, Shadcn UI
- **Backend**: Next.js Server Actions, Prisma ORM
- **Database**: PostgreSQL (Supabase)
- **AI**: Google Gemini
- **Auth**: Clerk
- **Jobs**: Inngest
- **Security**: Arcjet

## Project Structure

```
src/
├── app/
│   ├── api/                   # API routes
│   ├── dashboard/             # Dashboard pages
│   └── page.tsx               # Landing page
├── components/                # React components
├── lib/
│   ├── actions/               # Server actions
│   ├── inngest/               # Background jobs
│   └── utils.ts               # Utilities
└── prisma/schema.prisma       # Database schema
```

## Database Schema

- **User**: Authentication and preferences
- **Account**: Multiple financial accounts per user
- **Transaction**: Income and expense records
- **Budget**: Monthly budget limits
- **FinancialInsight**: AI-generated insights

## Environment Variables

Create `.env.local` with:
```
DATABASE_URL=your_supabase_url
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_key
CLERK_SECRET_KEY=your_key
GOOGLE_API_KEY=your_key
INNGEST_EVENT_KEY=your_key
INNGEST_SIGNING_KEY=your_key
ARCJET_KEY=your_key
RESEND_API_KEY=your_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Setup

1. Install dependencies: `npm install`
2. Configure environment variables
3. Set up database: `npx prisma migrate dev --name init`
4. Run dev server: `npm run dev`

## Learn More

To learn more about Next.js, visit the [Next.js documentation](https://nextjs.org/docs).

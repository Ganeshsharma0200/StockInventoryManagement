# ============================================
# ClipGenius — AI Shorts Generator SaaS
# ============================================
# Complete Setup Guide — Follow these steps to get running
# ============================================

## Prerequisites

- **Node.js** 20+ → https://nodejs.org
- **Python** 3.11+ → https://www.python.org
- **Docker Desktop** → https://www.docker.com/products/docker-desktop
- **FFmpeg** → https://ffmpeg.org/download.html (add to PATH)
- **Git** → https://git-scm.com

---

## Quick Start (5 minutes)

### 1. Start Database & Redis

```bash
docker compose up -d db redis
```

This starts PostgreSQL (port 5432) and Redis (port 6379).

### 2. Setup Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Edit .env file with your keys (see "Required Keys" section below)
# Then run migrations
alembic upgrade head

# Start backend
uvicorn app.main:app --reload --port 8000
```

### 3. Setup Frontend

```bash
cd frontend

# Dependencies are already installed (node_modules exists)
# If not: npm install

# Edit .env.local with your keys (see below)

# Start dev server
npm run dev
```

### 4. Open the App

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/docs (Swagger UI)
- Flower (task monitor): http://localhost:5555 (if started)

---

## Required Keys

### 🔐 Google OAuth (REQUIRED for login)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project (or select existing)
3. Go to **APIs & Services → Credentials**
4. Click **Create Credentials → OAuth Client ID**
5. Choose **Web application**
6. Set Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (frontend)
   - `http://localhost:8000/api/v1/auth/google/callback` (backend)
7. Copy **Client ID** and **Client Secret**

**Paste into:**
```
# backend/.env
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here

# frontend/.env.local
AUTH_GOOGLE_ID=your_client_id_here          # Same as above
AUTH_GOOGLE_SECRET=your_client_secret_here   # Same as above
```

### 🔑 Auth Secret (REQUIRED)

```bash
# Generate frontend auth secret:
npx auth secret
# Copy the output into frontend/.env.local → AUTH_SECRET=

# Generate backend secret:
python -c "import secrets; print(secrets.token_urlsafe(32))"
# Copy the output into backend/.env → SECRET_KEY=
```

### ☁️ AWS S3 (REQUIRED for video uploads)

1. Go to [AWS Console](https://console.aws.amazon.com)
2. Create an **S3 Bucket** (e.g., `clipgenius-uploads`)
3. Enable **CORS** on the bucket:
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["http://localhost:3000"],
    "ExposeHeaders": ["ETag"]
  }
]
```
4. Create an **IAM User** with S3 permissions
5. Copy Access Key and Secret Key

**Paste into backend/.env:**
```
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
S3_BUCKET_NAME=clipgenius-uploads
```

---

## Optional Keys

### 🤖 OpenAI API (for viral moment detection with GPT)

1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Create an API key

```
# backend/.env
OPENAI_API_KEY=sk-...
```

### 💳 Stripe (for payments)

1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Get API keys from **Developers → API Keys**
3. Create Products:
   - **Pro Plan**: $29/month → Copy Price ID
   - **Business Plan**: $99/month → Copy Price ID
4. Set up webhook endpoint: `https://your-domain.com/api/v1/payments/webhook`

```
# backend/.env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRO_PRICE_ID=price_...
STRIPE_BUSINESS_PRICE_ID=price_...

# frontend/.env.local
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

---

## Full Stack with Docker (Production-like)

```bash
# From project root
docker compose up -d

# This starts:
# - PostgreSQL (port 5432)
# - Redis (port 6379)
# - FastAPI backend (port 8000)
# - Celery worker (background processing)
# - Celery beat (scheduled tasks)
# - Flower monitoring (port 5555)
```

---

## Production Deployment

### Frontend → Vercel

```bash
cd frontend
npx vercel
# Follow prompts, set env vars in Vercel dashboard
```

### Backend → AWS EC2 / Railway / Render

1. Push code to GitHub
2. Connect to deployment platform
3. Set all env vars from backend/.env
4. Deploy with Docker

### Database → Managed PostgreSQL

- AWS RDS, Supabase, or Neon
- Update `DB_HOST`, `DB_USER`, `DB_PASSWORD` in backend/.env

---

## Project Structure

```
ai-short-generator/
├── frontend/                    # Next.js 16 + Tailwind v4
│   ├── src/
│   │   ├── app/                 # Pages (App Router)
│   │   │   ├── (auth)/login/    # Login page
│   │   │   ├── (dashboard)/     # Protected pages
│   │   │   │   ├── dashboard/   # Main dashboard
│   │   │   │   ├── upload/      # Video upload
│   │   │   │   ├── shorts/      # Generated shorts
│   │   │   │   ├── billing/     # Plans & billing
│   │   │   │   └── settings/    # Account settings
│   │   │   ├── api/auth/        # Auth.js handlers
│   │   │   └── globals.css      # Design system
│   │   ├── components/          # Reusable UI components
│   │   ├── lib/                 # Utils, API client, auth
│   │   └── types/               # TypeScript types
│   ├── .env.local               # Frontend env vars
│   └── vercel.json              # Vercel deployment config
│
├── backend/                     # FastAPI + Python
│   ├── app/
│   │   ├── api/v1/              # REST API routes
│   │   ├── core/                # Config, security, lifespan
│   │   ├── infrastructure/      # DB, S3, Celery workers
│   │   ├── models/              # SQLAlchemy ORM models
│   │   ├── schemas/             # Pydantic schemas
│   │   ├── services/            # Business logic
│   │   │   ├── ffmpeg_service.py
│   │   │   ├── transcription_service.py
│   │   │   ├── viral_detection_service.py
│   │   │   ├── audio_analysis_service.py
│   │   │   ├── scoring_service.py
│   │   │   ├── face_tracking_service.py
│   │   │   ├── caption_service.py
│   │   │   └── payment_service.py
│   │   └── main.py              # FastAPI app entry
│   ├── alembic/                 # DB migrations
│   ├── .env                     # Backend env vars
│   ├── Dockerfile
│   └── requirements.txt
│
├── deploy/                      # Deployment configs
│   ├── nginx.conf               # Production Nginx
│   └── deploy-manifest.json     # Cloud platform manifest
│
├── docker-compose.yml           # Full stack Docker
└── SETUP.md                     # This file
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `GOOGLE_CLIENT_ID is empty` | Add Google OAuth credentials to .env files |
| `Connection refused on 5432` | Run `docker compose up -d db` first |
| `ffmpeg not found` | Install FFmpeg and add to PATH |
| `ModuleNotFoundError` | Activate venv: `venv\Scripts\activate` |
| `Build fails with CSS error` | Run `npm install` in frontend/ |
| `Stripe webhook 400` | Update STRIPE_WEBHOOK_SECRET in .env |

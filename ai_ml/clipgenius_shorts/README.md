# 🎬 ClipGenius — AI Shorts Generator SaaS

> **Transform long-form videos into viral shorts with AI-powered moment detection, face tracking, and auto captions.**

**Status:** 🚀 Production-Ready | **Version:** 1.0.0 | **License:** MIT

---

## 📊 Tech Stack

| Component | Technology | Version |
|-----------|-----------|---------|
| **Frontend** | Next.js | 16 |
| **Backend** | FastAPI | 0.115 |
| **Database** | PostgreSQL | 15 |
| **Task Queue** | Celery | 5.4 |
| **Cache/Broker** | Redis | 7 |
| **Styling** | Tailwind CSS | v4 |
| **Auth** | NextAuth.js + JWT | - |
| **Video Processing** | FFmpeg | - |
| **Face Detection** | MediaPipe | 0.10 |
| **Audio Analysis** | Librosa | 0.10 |
| **Transcription** | Faster-Whisper | 1.1 |
| **AI/NLP** | OpenAI API | 1.30 |
| **Payments** | Stripe | 8.0 |
| **Cloud Storage** | AWS S3 + Boto3 | 1.35 |
| **Containerization** | Docker & Docker Compose | - |

---

## ✨ Features

### 🎬 Core Features
- **AI Viral Detection** — GPT/DeepSeek identifies the most clip-worthy moments from your video
- **Face Tracking** — MediaPipe-powered smart 9:16 vertical crop following the subject
- **Auto Captions** — 3 styles: MrBeast (energetic), TikTok (minimal), Yellow Highlight (emphasis)
- **Audio Analysis** — Librosa detects energy spikes, laughs, applause, and silent moments
- **Viral Scoring** — 0-100 score combining NLP sentiment + audio energy + engagement signals
- **Multiple Format Export** — TikTok, Instagram Reels, YouTube Shorts (ready to upload)

### 💼 Business Features
- **Stripe Billing** — Free (2 videos/month), Pro ($29/mo, 50 videos), Business ($99/mo, unlimited)
- **Subscription Management** — Cancel, upgrade, downgrade anytime
- **Usage Dashboard** — Real-time analytics on videos processed and credits used
- **Team Collaboration** — Share projects and manage team members (Pro+)

### 🔧 Technical Features
- **Async Processing** — Celery workers handle video encoding in background
- **Real-time Monitoring** — Flower UI to monitor task progress
- **Scalable Architecture** — Horizontal scaling with K8s support
- **Docker + K8s** — Production-ready containerized deployment
- **Database Migrations** — Alembic for seamless schema updates
- **API Documentation** — Auto-generated Swagger/ReDoc at `/docs` and `/redoc`

---

## 🚀 Quick Start (5 Minutes)

### Prerequisites
- **Node.js** 20+ → https://nodejs.org
- **Python** 3.11+ → https://www.python.org
- **Docker Desktop** → https://www.docker.com/products/docker-desktop
- **FFmpeg** → https://ffmpeg.org/download.html (add to PATH)
- **Git** → https://git-scm.com

### Step 1: Start Infrastructure
```bash
docker compose up -d db redis
# Starts PostgreSQL (port 5432) and Redis (port 6379)
```

### Step 2: Setup Backend
```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Configure .env (see "Configuration" section below)
# cp .env.example .env

# Run database migrations
alembic upgrade head

# Start backend
uvicorn app.main:app --reload --port 8000
```

### Step 3: Setup Frontend
```bash
cd frontend

npm install  # if node_modules doesn't exist

# Configure .env.local (see "Configuration" section below)

npm run dev
```

### Step 4: Open the App
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000/docs (Swagger UI)
- **Backend ReDoc:** http://localhost:8000/redoc (Alternative docs)
- **Flower Monitor:** http://localhost:5555 (task queue monitoring)

---

## 📋 Configuration

### Required: Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create project → **APIs & Services → Credentials**
3. **Create Credentials → OAuth Client ID → Web Application**
4. Add redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `http://localhost:8000/api/v1/auth/google/callback`
5. Copy Client ID & Secret

**Add to files:**
```ini
# backend/.env
GOOGLE_CLIENT_ID=your_id_here
GOOGLE_CLIENT_SECRET=your_secret_here

# frontend/.env.local
AUTH_GOOGLE_ID=your_id_here
AUTH_GOOGLE_SECRET=your_secret_here
```

### Required: Auth Secrets

```bash
# Frontend
npx auth secret  # Copy output to AUTH_SECRET in frontend/.env.local

# Backend
python -c "import secrets; print(secrets.token_urlsafe(32))"
# Copy output to SECRET_KEY in backend/.env
```

### Required: AWS S3

1. [AWS Console](https://console.aws.amazon.com) → Create S3 bucket (e.g., `clipgenius-uploads`)
2. **Enable CORS:**
```json
[{
  "AllowedHeaders": ["*"],
  "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
  "AllowedOrigins": ["http://localhost:3000"],
  "ExposeHeaders": ["ETag"]
}]
```
3. Create IAM user with S3 permissions
4. Copy Access & Secret keys

**Add to backend/.env:**
```ini
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
S3_BUCKET_NAME=clipgenius-uploads
AWS_REGION=us-east-1
```

### Optional: OpenAI API (for better AI detection)

1. [OpenAI Platform](https://platform.openai.com/api-keys) → Create API key
2. Add to backend/.env:
```ini
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o  # or gpt-3.5-turbo for cost savings
```

### Optional: Stripe Payments

1. [Stripe Dashboard](https://dashboard.stripe.com) → **Developers → API Keys**
2. Create Products:
   - **Pro Plan:** $29/month (copy Price ID)
   - **Business Plan:** $99/month (copy Price ID)
3. Create webhook endpoint at: `https://your-domain.com/api/v1/payments/webhook`

**Add to backend/.env:**
```ini
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRO_PRICE_ID=price_...
STRIPE_BUSINESS_PRICE_ID=price_...
```

**Add to frontend/.env.local:**
```ini
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

---

## 🏗️ Project Structure

```
ai-short-generator/
│
├── 📁 frontend/                          # Next.js 16 + Tailwind v4
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   │   └── login/                # Google OAuth login page
│   │   │   ├── (dashboard)/              # Protected pages (requires auth)
│   │   │   │   ├── dashboard/            # Main dashboard with stats
│   │   │   │   ├── upload/               # Video upload interface
│   │   │   │   ├── shorts/               # Generated shorts gallery
│   │   │   │   ├── billing/              # Plans & subscription
│   │   │   │   └── settings/             # Account settings
│   │   │   ├── api/auth/                 # NextAuth.js handlers
│   │   │   └── globals.css               # Design system & Tailwind
│   │   ├── components/                   # Reusable UI (Button, Card, Modal, etc.)
│   │   ├── lib/
│   │   │   ├── api.ts                    # Fetch wrapper for backend
│   │   │   ├── auth.ts                   # NextAuth config
│   │   │   └── utils.ts                  # Utilities & helpers
│   │   └── types/                        # TypeScript interfaces
│   ├── .env.local                        # Frontend environment variables
│   └── vercel.json                       # Vercel deployment config
│
├── 📁 backend/                           # FastAPI + Python 3.11
│   ├── app/
│   │   ├── main.py                       # FastAPI app entry point
│   │   │
│   │   ├── api/
│   │   │   ├── router.py                 # Main router (includes v1)
│   │   │   ├── deps.py                   # Dependency injection (auth, DB)
│   │   │   └── v1/
│   │   │       ├── auth.py               # POST /auth/login, /auth/google
│   │   │       ├── users.py              # GET /users/me, PUT /users/me
│   │   │       ├── videos.py             # POST /videos/upload, GET /videos/{id}
│   │   │       ├── shorts.py             # GET /shorts, GET /shorts/{id}
│   │   │       ├── payments.py           # POST /payments/subscribe, /webhook
│   │   │       └── tasks.py              # GET /tasks/{task_id}
│   │   │
│   │   ├── core/
│   │   │   ├── config.py                 # Settings & environment loading
│   │   │   ├── security.py               # JWT, password hashing
│   │   │   └── lifespan.py               # Startup/shutdown events
│   │   │
│   │   ├── models/                       # SQLAlchemy ORM models
│   │   │   ├── user.py                   # User(id, email, subscription_plan)
│   │   │   ├── video.py                  # Video(id, user_id, file_url, status)
│   │   │   └── short.py                  # Short(id, video_id, start_time, end_time, viral_score)
│   │   │
│   │   ├── schemas/                      # Pydantic request/response schemas
│   │   │   ├── auth.py                   # LoginRequest, TokenResponse
│   │   │   ├── user.py                   # UserResponse, UserUpdate
│   │   │   ├── video.py                  # VideoUpload, VideoResponse
│   │   │   └── short.py                  # ShortResponse
│   │   │
│   │   ├── services/                     # Business logic (11 services)
│   │   │   ├── auth_service.py           # JWT token generation, password validation
│   │   │   ├── ffmpeg_service.py         # Video encoding, format conversion
│   │   │   ├── transcription_service.py  # Speech-to-text using Faster-Whisper
│   │   │   ├── viral_detection_service.py # AI moment detection (GPT-4)
│   │   │   ├── audio_analysis_service.py # Energy, emotion, silence detection
│   │   │   ├── face_tracking_service.py  # MediaPipe face detection & tracking
│   │   │   ├── caption_service.py        # Generate & style captions
│   │   │   ├── scoring_service.py        # Combine scores into viral_score (0-100)
│   │   │   ├── shorts_service.py         # Orchestrate short creation
│   │   │   ├── video_service.py          # Video metadata, status management
│   │   │   └── payment_service.py        # Stripe subscription handling
│   │   │
│   │   └── infrastructure/
│   │       ├── db/
│   │       │   ├── database.py           # SQLAlchemy engine & session
│   │       │   └── base.py               # Base model for all ORM models
│   │       ├── storage/
│   │       │   └── s3.py                 # AWS S3 file upload/download
│   │       └── worker/
│   │           ├── celery_app.py         # Celery app config
│   │           └── tasks.py              # Async tasks (process_video, etc.)
│   │
│   ├── alembic/                          # Database migrations
│   │   ├── versions/                     # Migration files
│   │   ├── env.py                        # Migration environment
│   │   └── script.py.mako                # Migration template
│   │
│   ├── .env                              # Backend environment (DO NOT commit)
│   ├── .env.example                      # Template for .env
│   ├── requirements.txt                  # Python dependencies
│   └── Dockerfile                        # Docker image for backend
│
├── 📁 deploy/                            # Deployment configurations
│   ├── nginx.conf                        # Production Nginx reverse proxy
│   ├── deploy-manifest.json              # Cloud platform manifest
│   ├── k8s/                              # Kubernetes manifests (optional)
│   │   └── deployment.yaml               # K8s deployment config
│   └── README.md                         # Deployment guide
│
├── .gitignore                            # Git ignore rules
├── docker-compose.yml                    # Full-stack Docker orchestration
│   │                                     # Services: db, redis, backend, worker, beat, flower
│   │
├── SETUP.md                              # Detailed setup guide
├── README.md                             # This file
└── LICENSE                               # MIT License
```

---

## 🔌 API Endpoints

### Authentication
- `POST /api/v1/auth/login` — Email/password login
- `POST /api/v1/auth/google` — Google OAuth login
- `POST /api/v1/auth/refresh` — Refresh JWT token
- `POST /api/v1/auth/logout` — Invalidate session

### Users
- `GET /api/v1/users/me` — Get current user profile
- `PUT /api/v1/users/me` — Update profile
- `GET /api/v1/users/me/stats` — Get usage stats

### Videos
- `POST /api/v1/videos/upload` — Upload video file
- `GET /api/v1/videos/{id}` — Get video details
- `DELETE /api/v1/videos/{id}` — Delete video
- `GET /api/v1/videos` — List user's videos (paginated)

### Shorts
- `GET /api/v1/shorts` — List generated shorts
- `GET /api/v1/shorts/{id}` — Get short details
- `POST /api/v1/shorts/{id}/download` — Download short as MP4
- `DELETE /api/v1/shorts/{id}` — Delete short

### Payments
- `POST /api/v1/payments/subscribe` — Subscribe to plan
- `GET /api/v1/payments/subscription` — Get current subscription
- `POST /api/v1/payments/webhook` — Stripe webhook handler
- `POST /api/v1/payments/cancel` — Cancel subscription

### Tasks
- `GET /api/v1/tasks/{task_id}` — Get background task status

---

## 🐳 Docker Services

### Full Stack with Docker
```bash
docker compose up -d
```

This starts:
- **PostgreSQL** (port 5432) — Primary database
- **Redis** (port 6379) — Cache & Celery broker
- **FastAPI Backend** (port 8000) — API server (4 gunicorn workers)
- **Celery Worker** (no port) — Process videos, transcribe, detect faces
- **Celery Beat** (no port) — Run scheduled cleanup tasks
- **Flower** (port 5555) — Monitor Celery tasks

### Individual Services
```bash
# Start only DB and Redis
docker compose up -d db redis

# Start all services
docker compose up -d

# View logs
docker compose logs -f backend   # Backend logs
docker compose logs -f worker    # Worker logs

# Stop everything
docker compose down

# Remove all data (⚠️ careful!)
docker compose down -v
```

---

## 📊 Database Schema

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR UNIQUE NOT NULL,
  password_hash VARCHAR,
  full_name VARCHAR,
  subscription_plan ENUM('free', 'pro', 'business'),
  stripe_customer_id VARCHAR,
  videos_processed INT DEFAULT 0,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

### Videos Table
```sql
CREATE TABLE videos (
  id UUID PRIMARY KEY,
  user_id UUID FOREIGN KEY,
  filename VARCHAR,
  file_url VARCHAR (S3 URL),
  duration_sec FLOAT,
  status ENUM('uploaded', 'processing', 'completed', 'failed'),
  error_message VARCHAR,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

### Shorts Table
```sql
CREATE TABLE shorts (
  id UUID PRIMARY KEY,
  video_id UUID FOREIGN KEY,
  start_time_sec FLOAT,
  end_time_sec FLOAT,
  viral_score INT (0-100),
  captions_json JSON,
  s3_url VARCHAR,
  thumbnail_url VARCHAR,
  created_at TIMESTAMP
);
```

---

## 🚢 Deployment

### Frontend → Vercel (Recommended)
```bash
cd frontend
npx vercel

# Set env vars in Vercel dashboard:
# - AUTH_GOOGLE_ID
# - AUTH_GOOGLE_SECRET
# - AUTH_SECRET
# - NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
```

### Backend → AWS EC2 / Railway / Render

1. Push code to GitHub
2. Connect platform to repo
3. Set environment variables (all from backend/.env)
4. Deploy with Docker

### Database → Managed PostgreSQL

Use AWS RDS, Supabase, or Neon:
```ini
DB_HOST=your-postgres-host.rds.amazonaws.com
DB_USER=your_user
DB_PASSWORD=your_password
DB_NAME=ai_shorts
```

---

## 🧪 Testing

```bash
# Run backend tests (add tests/ folder first)
cd backend
pytest

# Run frontend tests
cd frontend
npm test

# Manual API testing with curl
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| `GOOGLE_CLIENT_ID is empty` | Add Google OAuth credentials to .env files |
| `Connection refused on 5432` | Run `docker compose up -d db` first |
| `ffmpeg not found` | Install FFmpeg and add to PATH |
| `ModuleNotFoundError` | Activate venv: `venv\Scripts\activate` |
| `Celery worker won't start` | Check Redis is running: `redis-cli ping` |
| `Stripe webhook 400` | Update STRIPE_WEBHOOK_SECRET in .env |
| `Face tracking is slow` | Enable GPU: Uncomment GPU in docker-compose.yml |

---

## 📚 Additional Resources

- **Setup Guide:** [SETUP.md](./SETUP.md) — Detailed configuration steps
- **API Docs:** http://localhost:8000/docs — Interactive Swagger UI
- **Task Monitoring:** http://localhost:5555 — Flower dashboard
- **Database Admin:** Use `pgAdmin` or connect with IDE (port 5432)

---

## 🤝 Contributing

1. Fork the repo
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m "Add amazing feature"`
4. Push: `git push origin feature/amazing-feature`
5. Open Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — See [LICENSE](./LICENSE) for details.

---

## 👨‍💻 Author

**ClipGenius Team**

- Built with ❤️ to help creators go viral
- Questions? Open an issue on GitHub

---

**Last Updated:** 2024 | **Status:** Active Development 🚀
#   a i - s h o r t - g e n e r a t o r 
 
 # ai-short-generator
#   a i - s h o r t - g e n e r a t o r 
 
 
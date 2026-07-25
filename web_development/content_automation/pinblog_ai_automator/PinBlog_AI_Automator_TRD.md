# Technical Requirement Document: PinBlog AI Automator

## Document Metadata

- Product: PinBlog AI Automator
- Document type: Technical Requirement Document
- Target implementation: MVP plus scalable foundation
- Frontend: Next.js App Router, React, TypeScript, Tailwind CSS, Shadcn UI
- Backend: Next.js App Router API route handlers under `app/api`
- Database: Supabase PostgreSQL
- ORM: Prisma
- AI: Gemini API
- Publishing: Blogger API
- Distribution: Pinterest API
- Scheduler: Vercel Cron
- Deployment: Vercel

## Technical Assumptions

- Supabase Auth will be used for user authentication because Supabase is already selected for the database platform.
- Prisma will be used for application data access from server-side Next.js code.
- External API credentials and OAuth refresh tokens will be encrypted before storage.
- Vercel Cron runs in UTC, so the daily 9:00 AM IST automation must run at 3:30 AM UTC using `30 3 * * *`.
- Gemini free-tier availability and limits vary by model, project, and account tier. The system must treat Gemini model and quota as configurable and must handle `429` and quota errors gracefully.
- Blogger publishing requires Google OAuth authorization with Blogger scope.
- Pinterest Pin creation requires Pinterest OAuth access, selected board ID, image media source, and Blogger post URL as the Pin `link`.
- Pin image URLs must be publicly accessible because Pinterest must fetch the image from the URL.

## 1. System Architecture

### 1.1 High-Level Architecture

```text
User Browser
  |
  | HTTPS
  v
Next.js App on Vercel
  |
  | App Router pages, React Server Components, Client Components
  |
  +--> Next.js API Route Handlers
        |
        +--> Auth/session service using Supabase Auth
        +--> Prisma repositories
        +--> Gemini provider adapter
        +--> Blogger provider adapter
        +--> Pinterest provider adapter
        +--> Image storage/provider adapter
        +--> Job orchestration service
        |
        v
Supabase PostgreSQL
  |
  +--> app tables
  +--> job logs
  +--> encrypted credentials
  +--> generated post metadata

Vercel Cron
  |
  v
GET /api/cron/daily-post
  |
  v
Automation job runner
  |
  +--> Gemini API
  +--> Supabase Storage or image provider
  +--> Blogger API
  +--> Pinterest API
```

### 1.2 Core Runtime Components

- `web-ui`: Next.js App Router pages and layouts.
- `api-routes`: Next.js route handlers for auth helpers, project management, integrations, AI generation, publishing, jobs, and admin.
- `service-layer`: TypeScript services that enforce business logic.
- `provider-adapters`: Isolated adapters for Gemini, Blogger, Pinterest, OAuth, and image storage.
- `repository-layer`: Prisma-based data access with tenant/user authorization checks.
- `job-runner`: DB-backed automation runner triggered by Vercel Cron and manual retry routes.
- `observability-layer`: Structured logs stored in PostgreSQL and Vercel runtime logs.

### 1.3 Automation Sequence

```text
Vercel Cron at 03:30 UTC
  -> /api/cron/daily-post validates CRON_SECRET
  -> find active automation_orders due for 09:00 Asia/Kolkata
  -> create publishing_job if not already created for current IST date
  -> lock job
  -> generate topic with Gemini
  -> generate SEO blog package with Gemini
  -> generate image prompt and image
  -> upload image to public storage if needed
  -> publish Blogger post
  -> read Blogger post URL
  -> create Pinterest Pin with Blogger URL as destination link
  -> save final job, post, pin, and step statuses
  -> release lock
```

### 1.4 Architectural Principles

- Keep provider-specific logic out of route handlers.
- Make every external API step idempotent or duplicate-safe.
- Store all job state before and after each external API call.
- Validate AI output with schemas before publishing.
- Never expose secrets in client components, logs, or API responses.
- Use database statuses as the source of truth for automation state.

## 2. Frontend Architecture

### 2.1 App Router Structure

```text
app/
  (public)/
    page.tsx
  (auth)/
    login/page.tsx
    signup/page.tsx
    callback/page.tsx
  (app)/
    layout.tsx
    dashboard/page.tsx
    projects/page.tsx
    projects/[projectId]/page.tsx
    projects/[projectId]/settings/page.tsx
    projects/[projectId]/automation/page.tsx
    projects/[projectId]/editor/[postId]/page.tsx
    projects/[projectId]/logs/page.tsx
    integrations/gemini/page.tsx
    integrations/blogger/page.tsx
    integrations/pinterest/page.tsx
    ads-readiness/page.tsx
  admin/
    layout.tsx
    page.tsx
    jobs/page.tsx
    errors/page.tsx
    users/page.tsx
  api/
    ...
```

### 2.2 Frontend Patterns

- Use React Server Components for initial data fetches.
- Use Client Components for forms, OAuth buttons, retry buttons, dynamic tables, and toasts.
- Use TypeScript shared types from `lib/types`.
- Use Zod schemas shared between frontend forms and backend validation where possible.
- Use Shadcn UI components for forms, cards, tabs, tables, dialogs, dropdowns, alerts, badges, and toast notifications.
- Use Tailwind CSS utility classes for layout and responsive behavior.

### 2.3 Key Frontend Pages

Dashboard:

- Shows setup progress, next run, active projects, recent jobs, failed jobs, recent Blogger posts, and recent Pinterest Pins.
- Primary actions: create project, connect provider, create automation order, retry failed job.

Project setup:

- Project name.
- Niche.
- Target audience.
- Language.
- Tone.
- Default content length.
- Topic source.
- Blogger blog selector.
- Pinterest board selector.
- Automation status.

Gemini settings:

- API key input.
- Model selector.
- Test connection button.
- Current key status.
- Last quota/rate-limit error.

Blogger integration:

- Connect Blogger button.
- OAuth status.
- Connected Google account.
- Blog selector.
- Test publish draft button.

Pinterest integration:

- Connect Pinterest button.
- OAuth status.
- Board selector.
- Refresh boards button.
- Test Pin draft/validation state.

Automation order:

- Daily schedule display: 9:00 AM IST.
- Publish mode: draft or publish.
- Topic source: AI generated, topic queue, or keyword list.
- SEO minimum score.
- Auto-publish toggle.
- Pause/resume automation.

Logs:

- Job table with status, run date, project, failed step, retry count, duration.
- Job detail timeline with step logs.
- Retry button only when `retry_eligible = true`.

Admin:

- System job metrics.
- Failed jobs grouped by provider.
- Error logs with redacted details.
- User/project pause controls.

### 2.4 UI State Requirements

Each page with remote data must include:

- Loading state.
- Empty state.
- Error state.
- Success toast for mutations.
- Disabled action states while pending.
- Clear call to action when setup is incomplete.

## 3. Backend Architecture

### 3.1 Backend Layering

```text
app/api/*/route.ts
  -> validate request
  -> get authenticated user
  -> call service
  -> return typed response

lib/services/*
  -> business rules
  -> orchestration
  -> status transitions

lib/providers/*
  -> Gemini, Blogger, Pinterest, OAuth, image storage

lib/repositories/*
  -> Prisma queries
  -> authorization filters

lib/security/*
  -> encryption
  -> auth guards
  -> rate limits
  -> redaction

lib/jobs/*
  -> job locking
  -> retry planning
  -> step execution
```

### 3.2 Suggested Folder Structure

```text
lib/
  auth/
    server.ts
    middleware.ts
    roles.ts
  prisma/
    client.ts
  repositories/
    projects.repo.ts
    jobs.repo.ts
    integrations.repo.ts
    posts.repo.ts
  services/
    project.service.ts
    automation.service.ts
    gemini.service.ts
    blogger.service.ts
    pinterest.service.ts
    ads-checklist.service.ts
    dashboard.service.ts
  providers/
    gemini.provider.ts
    blogger.provider.ts
    pinterest.provider.ts
    image.provider.ts
  jobs/
    daily-runner.ts
    retry-policy.ts
    job-lock.ts
    idempotency.ts
  security/
    crypto.ts
    rate-limit.ts
    redact.ts
    validate-cron.ts
  validation/
    project.schema.ts
    automation.schema.ts
    ai.schema.ts
    integration.schema.ts
  types/
    api.ts
    domain.ts
```

### 3.3 Runtime Requirements

- Use Node.js runtime for all API routes that use Prisma, OAuth, crypto, or external APIs.
- Do not run Prisma routes on Edge runtime.
- Use a single Prisma client instance per server process.
- Use Supabase connection pooling for runtime queries and direct connection for migrations.
- Use structured JSON responses with consistent error format.

### 3.4 Standard API Response Format

Success:

```json
{
  "ok": true,
  "data": {}
}
```

Error:

```json
{
  "ok": false,
  "error": {
    "code": "BLOGGER_TOKEN_EXPIRED",
    "message": "Blogger connection expired. Reconnect Blogger to continue.",
    "retryable": false,
    "correlationId": "job_abc_step_xyz"
  }
}
```

## 4. Database Schema Overview

### 4.1 Entity Overview

- `users`: app profile mapped to Supabase Auth user.
- `projects`: blog automation workspace.
- `publishing_accounts`: connected Gemini, Blogger, and Pinterest account records.
- `oauth_tokens`: encrypted OAuth tokens and expiry metadata.
- `automation_orders`: daily run settings.
- `topic_queue`: manual or AI-generated topics awaiting use.
- `posts`: generated blog content and Blogger publish metadata.
- `seo_metadata`: SEO fields and score.
- `blog_images`: image prompts, provider metadata, image URLs.
- `pinterest_boards`: selected and cached Pinterest boards.
- `pinterest_pins`: created Pin records.
- `publishing_jobs`: one automation run.
- `publishing_job_steps`: step-level execution timeline.
- `ai_generation_logs`: prompt/model/output metadata.
- `error_logs`: redacted operational errors.
- `ads_readiness_checklists`: site/post ad readiness state.
- `analytics_snapshots`: future analytics snapshots.
- `audit_logs`: sensitive actions and admin changes.
- `rate_limit_events`: app-level throttling records.

### 4.2 Prisma Schema Excerpt

```prisma
enum UserRole {
  USER
  ADMIN
  SUPPORT
}

enum ProjectStatus {
  DRAFT
  ACTIVE
  PAUSED
  ARCHIVED
}

enum ProviderType {
  GEMINI
  BLOGGER
  PINTEREST
}

enum JobStatus {
  QUEUED
  RUNNING
  COMPLETED
  FAILED
  RETRY_SCHEDULED
  SKIPPED
  CANCELLED
}

enum JobStepStatus {
  PENDING
  RUNNING
  COMPLETED
  FAILED
  SKIPPED
}

enum PostStatus {
  DRAFT
  GENERATED
  SEO_FAILED
  READY
  PUBLISHED
  FAILED
}

enum PinStatus {
  DRAFT
  READY
  CREATED
  FAILED
}

model User {
  id            String   @id @default(cuid())
  authUserId    String   @unique @db.Uuid
  email         String   @unique
  role          UserRole @default(USER)
  timezone      String   @default("Asia/Kolkata")
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  projects      Project[]
  accounts      PublishingAccount[]
  jobs          PublishingJob[]
}

model Project {
  id              String        @id @default(cuid())
  userId          String
  name            String
  niche           String
  targetAudience  String
  language        String        @default("English")
  tone            String        @default("Helpful")
  status          ProjectStatus @default(DRAFT)
  timezone        String        @default("Asia/Kolkata")
  scheduleTime    String        @default("09:00")
  minSeoScore     Int           @default(70)
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  user            User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  orders          AutomationOrder[]
  posts           Post[]
  jobs            PublishingJob[]

  @@index([userId, status])
}

model PublishingAccount {
  id                  String       @id @default(cuid())
  userId              String
  provider            ProviderType
  displayName         String?
  externalAccountId   String?
  encryptedApiKey     String?
  status              String       @default("connected")
  lastValidatedAt     DateTime?
  lastErrorCode       String?
  createdAt           DateTime     @default(now())
  updatedAt           DateTime     @updatedAt

  user                User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  oauthToken          OAuthToken?

  @@unique([userId, provider, externalAccountId])
  @@index([userId, provider, status])
}

model OAuthToken {
  id                    String             @id @default(cuid())
  publishingAccountId    String             @unique
  encryptedAccessToken   String
  encryptedRefreshToken  String?
  scope                 String?
  expiresAt             DateTime?
  createdAt             DateTime           @default(now())
  updatedAt             DateTime           @updatedAt

  account               PublishingAccount  @relation(fields: [publishingAccountId], references: [id], onDelete: Cascade)
}

model AutomationOrder {
  id                    String    @id @default(cuid())
  projectId             String
  geminiAccountId       String
  bloggerAccountId      String
  pinterestAccountId    String
  bloggerBlogId         String
  pinterestBoardId      String
  status                String    @default("active")
  scheduleTime          String    @default("09:00")
  timezone              String    @default("Asia/Kolkata")
  publishMode           String    @default("publish")
  topicMode             String    @default("ai_generated")
  modelName             String    @default("gemini-2.5-flash")
  contentLength         String    @default("medium")
  minSeoScore           Int       @default(70)
  lastRunAt             DateTime?
  nextRunAt             DateTime?
  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt

  project               Project   @relation(fields: [projectId], references: [id], onDelete: Cascade)
  jobs                  PublishingJob[]

  @@index([status, timezone, scheduleTime])
  @@index([projectId, status])
}

model Post {
  id                 String     @id @default(cuid())
  projectId          String
  jobId              String?    @unique
  title              String
  slug               String
  focusKeyword       String?
  articleHtml        String
  articleMarkdown    String?
  bloggerLabels      String[]
  status             PostStatus @default(DRAFT)
  bloggerPostId      String?
  bloggerPostUrl     String?
  publishedAt        DateTime?
  createdAt          DateTime   @default(now())
  updatedAt          DateTime   @updatedAt

  project            Project    @relation(fields: [projectId], references: [id], onDelete: Cascade)
  job                PublishingJob? @relation(fields: [jobId], references: [id])
  seoMetadata        SeoMetadata?
  image              BlogImage?
  pins               PinterestPin[]

  @@index([projectId, status, createdAt])
  @@index([bloggerPostId])
}

model SeoMetadata {
  id              String   @id @default(cuid())
  postId          String   @unique
  seoTitle        String
  metaDescription String
  score           Int
  passedChecks    Json
  failedChecks    Json
  suggestions     Json
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  post            Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
}

model BlogImage {
  id              String   @id @default(cuid())
  postId          String   @unique
  prompt          String
  altText         String
  provider        String
  imageUrl        String?
  storagePath     String?
  status          String   @default("pending")
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  post            Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
}

model PinterestBoard {
  id                 String   @id @default(cuid())
  userId             String
  accountId          String
  pinterestBoardId   String
  name               String
  url                String?
  isSelected         Boolean  @default(false)
  lastSyncedAt       DateTime?
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt

  @@unique([accountId, pinterestBoardId])
  @@index([userId, accountId])
}

model PinterestPin {
  id                 String    @id @default(cuid())
  postId             String
  jobId              String?   @unique
  pinterestPinId     String?
  pinterestPinUrl    String?
  pinterestBoardId   String
  destinationUrl     String
  title              String
  description        String
  imageUrl           String
  status             PinStatus @default(DRAFT)
  createdAt          DateTime  @default(now())
  updatedAt          DateTime  @updatedAt

  post               Post      @relation(fields: [postId], references: [id], onDelete: Cascade)

  @@index([postId, status])
  @@index([pinterestPinId])
}

model PublishingJob {
  id                 String    @id @default(cuid())
  userId             String
  projectId          String
  automationOrderId  String
  runDateIst         String
  status             JobStatus @default(QUEUED)
  currentStep        String?
  idempotencyKey     String    @unique
  lockedAt           DateTime?
  startedAt          DateTime?
  completedAt        DateTime?
  failedAt           DateTime?
  retryCount         Int       @default(0)
  nextRetryAt        DateTime?
  retryEligible      Boolean   @default(false)
  createdAt          DateTime  @default(now())
  updatedAt          DateTime  @updatedAt

  user               User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  project            Project   @relation(fields: [projectId], references: [id], onDelete: Cascade)
  order              AutomationOrder @relation(fields: [automationOrderId], references: [id], onDelete: Cascade)
  post               Post?
  steps              PublishingJobStep[]
  errors             ErrorLog[]

  @@unique([automationOrderId, runDateIst])
  @@index([status, nextRetryAt])
  @@index([userId, createdAt])
}

model PublishingJobStep {
  id              String        @id @default(cuid())
  jobId           String
  stepKey         String
  status          JobStepStatus @default(PENDING)
  startedAt       DateTime?
  completedAt     DateTime?
  durationMs      Int?
  attempt         Int           @default(1)
  provider        String?
  message         String?
  metadata        Json?
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  job             PublishingJob @relation(fields: [jobId], references: [id], onDelete: Cascade)

  @@unique([jobId, stepKey, attempt])
  @@index([jobId, status])
}

model AiGenerationLog {
  id              String   @id @default(cuid())
  userId          String
  projectId       String
  jobId           String?
  modelName       String
  promptVersion   String
  promptHash      String
  requestType     String
  inputTokens     Int?
  outputTokens    Int?
  status          String
  errorCode       String?
  rawResponse     Json?
  createdAt       DateTime @default(now())

  @@index([projectId, createdAt])
  @@index([status, errorCode])
}

model ErrorLog {
  id              String   @id @default(cuid())
  userId          String?
  projectId       String?
  jobId           String?
  provider        String?
  code            String
  message         String
  retryable       Boolean  @default(false)
  statusCode      Int?
  metadata        Json?
  createdAt       DateTime @default(now())

  job             PublishingJob? @relation(fields: [jobId], references: [id], onDelete: SetNull)

  @@index([provider, code, createdAt])
  @@index([jobId])
}
```

### 4.3 Critical Indexes and Constraints

- `PublishingJob.automationOrderId + runDateIst` must be unique to prevent duplicate daily runs.
- `PublishingJob.idempotencyKey` must be unique.
- `Post.bloggerPostId` indexed for retry reconciliation.
- `PinterestPin.pinterestPinId` indexed for retry reconciliation.
- `PublishingJob.status + nextRetryAt` indexed for retry worker queries.
- Provider account records indexed by `userId`, `provider`, and `status`.

## 5. API Route List

### 5.1 Auth and User

| Method | Route | Purpose | Auth |
| --- | --- | --- | --- |
| GET | `/api/auth/session` | Return current session profile | User |
| POST | `/api/auth/logout` | Clear session | User |
| GET | `/api/user/settings` | Fetch user settings | User |
| PATCH | `/api/user/settings` | Update timezone, defaults, notifications | User |

### 5.2 Projects

| Method | Route | Purpose | Auth |
| --- | --- | --- | --- |
| GET | `/api/projects` | List user's projects | User |
| POST | `/api/projects` | Create project | User |
| GET | `/api/projects/[projectId]` | Get project detail | User |
| PATCH | `/api/projects/[projectId]` | Update project | User |
| DELETE | `/api/projects/[projectId]` | Archive project | User |

### 5.3 Gemini

| Method | Route | Purpose | Auth |
| --- | --- | --- | --- |
| POST | `/api/integrations/gemini/validate-key` | Validate and store encrypted API key | User |
| GET | `/api/integrations/gemini/status` | Show connection/model status | User |
| PATCH | `/api/integrations/gemini/settings` | Update model and generation defaults | User |
| POST | `/api/ai/generate-topic` | Generate topic manually | User |
| POST | `/api/ai/generate-blog` | Generate blog package manually | User |
| POST | `/api/ai/seo-score` | Score draft content | User |
| POST | `/api/ai/generate-image` | Generate image or image prompt | User |

### 5.4 Blogger

| Method | Route | Purpose | Auth |
| --- | --- | --- | --- |
| GET | `/api/integrations/blogger/oauth/start` | Start Google OAuth | User |
| GET | `/api/integrations/blogger/oauth/callback` | Handle Google OAuth callback | User |
| GET | `/api/integrations/blogger/blogs` | List Blogger blogs | User |
| POST | `/api/blogger/test-draft` | Publish test draft | User |
| POST | `/api/blogger/publish` | Publish generated post | User |
| POST | `/api/blogger/disconnect` | Revoke/delete connection | User |

### 5.5 Pinterest

| Method | Route | Purpose | Auth |
| --- | --- | --- | --- |
| GET | `/api/integrations/pinterest/oauth/start` | Start Pinterest OAuth | User |
| GET | `/api/integrations/pinterest/oauth/callback` | Handle Pinterest OAuth callback | User |
| GET | `/api/integrations/pinterest/boards` | List Pinterest boards | User |
| POST | `/api/integrations/pinterest/boards/sync` | Refresh cached boards | User |
| POST | `/api/pinterest/create-pin` | Create Pin manually | User |
| POST | `/api/pinterest/disconnect` | Revoke/delete connection | User |

### 5.6 Automation and Jobs

| Method | Route | Purpose | Auth |
| --- | --- | --- | --- |
| POST | `/api/automation-orders` | Create automation order | User |
| GET | `/api/automation-orders` | List orders | User |
| PATCH | `/api/automation-orders/[orderId]` | Update/pause/resume order | User |
| GET | `/api/jobs` | List publishing jobs | User |
| GET | `/api/jobs/[jobId]` | Get job detail and step timeline | User |
| POST | `/api/jobs/[jobId]/retry` | Retry failed job | User |
| POST | `/api/jobs/[jobId]/cancel` | Cancel queued/retry job | User |
| GET | `/api/cron/daily-post` | Vercel Cron entrypoint | Cron secret |

### 5.7 Dashboard and Admin

| Method | Route | Purpose | Auth |
| --- | --- | --- | --- |
| GET | `/api/dashboard/stats` | User dashboard metrics | User |
| GET | `/api/dashboard/setup-status` | Setup checklist state | User |
| GET | `/api/ads-checklist/[projectId]` | Get ads readiness checklist | User |
| PATCH | `/api/ads-checklist/[projectId]` | Update checklist | User |
| GET | `/api/admin/stats` | System metrics | Admin |
| GET | `/api/admin/jobs` | All jobs with filters | Admin |
| GET | `/api/admin/errors` | Error log explorer | Admin |
| PATCH | `/api/admin/projects/[projectId]/pause` | Admin pause project | Admin |

## 6. Cron Workflow

### 6.1 Vercel Cron Configuration

Create `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/cron/daily-post",
      "schedule": "30 3 * * *"
    }
  ]
}
```

Reason:

- IST is UTC+05:30.
- 9:00 AM IST equals 3:30 AM UTC.
- Vercel cron expressions use UTC.

### 6.2 Cron Route Requirements

Route: `GET /api/cron/daily-post`

Validation:

- Require `Authorization: Bearer ${CRON_SECRET}` or `x-cron-secret`.
- Reject if secret missing or invalid.
- Reject if request is not from expected cron path.

Main behavior:

1. Compute current local date in `Asia/Kolkata`.
2. Fetch active automation orders due at `09:00`.
3. For each order, create or find one job by `automationOrderId + runDateIst`.
4. Skip if job is completed or running.
5. Acquire database lock by setting `lockedAt` only when null or stale.
6. Execute job steps.
7. Store status and logs.
8. Release lock.

### 6.3 Job Step Keys

- `select_topic`
- `generate_blog`
- `generate_seo_metadata`
- `generate_image_prompt`
- `generate_image`
- `upload_image`
- `publish_blogger`
- `create_pinterest_pin`
- `finalize`

### 6.4 Job Runner Pseudo-Code

```ts
export async function runDailyAutomation() {
  const runDateIst = getDateInTimezone("Asia/Kolkata");
  const dueOrders = await automationRepo.findDueOrders({
    scheduleTime: "09:00",
    timezone: "Asia/Kolkata",
  });

  for (const order of dueOrders) {
    const job = await jobsRepo.createDailyJobOnce(order.id, runDateIst);
    const lock = await jobsRepo.acquireLock(job.id);
    if (!lock.acquired) continue;

    try {
      await automationService.runJob(job.id);
    } catch (error) {
      await automationService.handleFailure(job.id, error);
    } finally {
      await jobsRepo.releaseLock(job.id);
    }
  }
}
```

### 6.5 Manual Retry Workflow

Route: `POST /api/jobs/[jobId]/retry`

- Verify user owns job.
- Verify job status is `FAILED` or `RETRY_SCHEDULED`.
- Verify `retryEligible = true`.
- Reuse existing job and resume from failed step.
- Do not regenerate successful external resources unless retry policy requires it.

## 7. Blogger API Integration

### 7.1 OAuth Requirements

Provider: Google OAuth for Blogger.

Required scope:

- `https://www.googleapis.com/auth/blogger`

Stored metadata:

- Google account ID.
- Display email/name.
- Encrypted access token.
- Encrypted refresh token.
- Scope.
- Expiration timestamp.
- Selected Blogger blog ID.

### 7.2 Blogger Blog Selection

After OAuth:

1. Refresh access token if needed.
2. Call Blogger API to list blogs for authenticated user.
3. Store blog ID, name, URL, and selected status.
4. User selects the target blog for a project or automation order.

### 7.3 Publish Post Request

Endpoint:

```text
POST https://www.googleapis.com/blogger/v3/blogs/{blogId}/posts?isDraft={boolean}
```

Request body:

```json
{
  "kind": "blogger#post",
  "title": "Generated SEO Blog Title",
  "content": "<h1>Generated SEO Blog Title</h1><p>...</p>",
  "labels": ["Niche", "Keyword", "Guide"]
}
```

Expected response fields:

- `id`
- `title`
- `url`
- `published`
- `updated`

### 7.4 Blogger Content Formatting

The app must convert generated content to Blogger-compatible HTML:

- Use one H1.
- Use H2/H3 hierarchy.
- Add image block near introduction or after first section.
- Add image alt text.
- Add FAQ section.
- Avoid unsupported scripts.
- Sanitize HTML before publish.

Image handling:

- Blogger post content should reference a public image URL.
- Store images in Supabase Storage or a configured public image provider.
- If image generation fails, either stop before publishing or publish without image only if user setting allows it.

### 7.5 Blogger Error Handling

Handle:

- `401`: access token expired or invalid. Refresh token and retry once.
- `403`: missing scope or no blog permission. Require reconnect.
- `404`: selected blog ID not found. Ask user to reselect blog.
- `429`: provider quota/rate limit. Schedule retry.
- `5xx`: transient provider error. Retry with backoff.

## 8. Pinterest API Integration

### 8.1 OAuth Requirements

Required scopes for MVP:

- `boards:read`
- `pins:read`
- `pins:write`

Optional future scope:

- `boards:write` if the app creates boards.

Stored metadata:

- Pinterest account ID.
- Display username.
- Encrypted access token.
- Encrypted refresh token if provided.
- Scope.
- Expiration timestamp.
- Selected board ID.

### 8.2 Board Selection

Flow:

1. User connects Pinterest.
2. System calls Pinterest boards endpoint with `boards:read`.
3. Cache board ID, name, privacy/type if returned, URL if available.
4. User selects board for the project.
5. Automation uses stored board ID, not board name.

### 8.3 Create Pin Request

Endpoint:

```text
POST https://api.pinterest.com/v5/pins
```

Request body for image URL Pin:

```json
{
  "board_id": "123456789",
  "title": "Generated Pinterest Pin Title",
  "description": "Generated Pinterest description with natural keywords.",
  "link": "https://example.blogspot.com/2026/05/generated-post.html",
  "media_source": {
    "source_type": "image_url",
    "url": "https://public-cdn.example.com/pin-image.jpg"
  }
}
```

Required business rule:

- `link` must equal the Blogger post URL saved in `posts.bloggerPostUrl`.

### 8.4 Pinterest Error Handling

Handle:

- `400`: invalid image URL, invalid board ID, invalid payload.
- `401`: access token invalid. Refresh or reconnect.
- `403`: missing scope or app access limitation.
- `404`: board not found. Ask user to reselect board.
- `409` or duplicate-like response: reconcile with existing Pin record if possible.
- `429`: schedule retry based on provider guidance.
- `5xx`: transient provider error. Retry with backoff.

### 8.5 Pinterest Compliance Requirements

- Do not create misleading Pin titles.
- Do not create spammy descriptions or excessive hashtags.
- Do not create duplicate Pins repeatedly from retries.
- Use one Pin per daily post in MVP.
- Make destination URL transparent and relevant.

## 9. Gemini API Usage

### 9.1 Gemini Account Setup

User-provided fields:

- API key.
- Preferred model.
- Language.
- Tone.
- Content length.
- Default niche and audience inherited from project.

Validation:

- Store encrypted API key.
- Send a low-cost test prompt.
- Save model name and validation timestamp.
- If validation fails, store sanitized provider error.

### 9.2 Generation Tasks

Task 1: Topic generation.

Output:

```json
{
  "topic": "Beginner guide to ...",
  "focusKeyword": "...",
  "searchIntent": "informational",
  "rationale": "..."
}
```

Task 2: SEO blog package.

Output:

```json
{
  "title": "SEO title",
  "slug": "seo-title",
  "metaDescription": "Meta description under configured limit.",
  "focusKeyword": "keyword",
  "secondaryKeywords": ["keyword 1", "keyword 2"],
  "articleMarkdown": "...",
  "articleHtml": "...",
  "faq": [
    {
      "question": "Question?",
      "answer": "Answer."
    }
  ],
  "bloggerLabels": ["label1", "label2"],
  "imagePrompt": "Image prompt...",
  "imageAltText": "Descriptive alt text",
  "pinterestTitle": "Pin title",
  "pinterestDescription": "Pin description",
  "pinterestHashtags": ["#topic"]
}
```

Task 3: SEO score.

Output:

```json
{
  "score": 82,
  "passedChecks": ["H1 present", "Meta description present"],
  "failedChecks": ["Internal links missing"],
  "suggestions": ["Add one relevant internal link."],
  "finalStatus": "PUBLISH_READY"
}
```

Task 4: Image prompt and image generation.

- Always generate image prompt.
- Generate image through Gemini image generation when configured and available.
- If image generation is not available for the user's model/tier, mark image step as failed or needs provider configuration.
- Store generated image in public storage before Blogger/Pinterest usage.

### 9.3 Gemini Prompt Rules

Each prompt must include:

- Project niche.
- Audience.
- Language.
- Tone.
- Topic.
- SEO constraints.
- Blogger formatting constraints.
- Pinterest requirements.
- Prohibited content rules.
- JSON output contract.

Validation:

- Parse JSON with Zod.
- Reject malformed output.
- Retry once with a "repair JSON" prompt if malformed.
- Block publishing if required fields are missing.

### 9.4 Gemini Rate-Limit Handling

Gemini rate limits are evaluated by dimensions such as requests per minute, tokens per minute, and requests per day. They vary by model and project tier.

Implementation requirements:

- Store model per automation order.
- Track `429` and quota errors in `ai_generation_logs`.
- Do not run many Gemini jobs concurrently for the same API key.
- Use backoff and retry windows.
- Display user-facing quota messages.
- Allow users to change model if their chosen model is unavailable.

## 10. Auth Flow

### 10.1 User Authentication

Provider:

- Supabase Auth.

Supported MVP methods:

- Email/password.
- Magic link optional.

Flow:

1. User signs up through Supabase Auth.
2. App receives session cookie via Supabase SSR helpers.
3. Server creates or updates local `User` profile with `authUserId`.
4. Protected app routes verify session in middleware/server helper.
5. API routes call `requireUser()` before accessing user data.

### 10.2 Route Protection

Public:

- Landing page.
- Login.
- Signup.
- OAuth callback routes with state verification.

Authenticated:

- Dashboard.
- Projects.
- Integrations.
- Jobs.
- Ads checklist.

Admin:

- Admin dashboard.
- Admin jobs.
- Admin errors.
- Admin controls.

### 10.3 OAuth Connection Flow

Blogger/Pinterest flow:

1. User clicks connect.
2. Server creates signed OAuth state containing user ID, provider, redirect target, and nonce.
3. Server redirects to provider authorization URL.
4. Provider redirects back to callback route.
5. Server validates state and nonce.
6. Server exchanges code for tokens.
7. Server encrypts tokens and stores provider account.
8. Server redirects to integration page.

## 11. Security

### 11.1 Secrets and Token Storage

Required environment variables:

```text
DATABASE_URL=
DIRECT_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
APP_ENCRYPTION_KEY=
CRON_SECRET=
GEMINI_DEFAULT_MODEL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_OAUTH_REDIRECT_URI=
PINTEREST_CLIENT_ID=
PINTEREST_CLIENT_SECRET=
PINTEREST_OAUTH_REDIRECT_URI=
NEXT_PUBLIC_APP_URL=
```

Rules:

- `SUPABASE_SERVICE_ROLE_KEY` must never be exposed to browser code.
- OAuth tokens and Gemini API keys must be encrypted using AES-256-GCM or equivalent.
- Store encryption key only in Vercel environment variables.
- Redact secrets before logging.
- Never return plaintext secrets through API responses.

### 11.2 Authorization

- Every user-owned table query must filter by `userId`.
- Admin routes must require `role = ADMIN`.
- Project access must be checked before job, post, board, or checklist access.
- OAuth callbacks must validate state to prevent CSRF.
- Cron endpoint must validate `CRON_SECRET`.

### 11.3 Input Validation

- Use Zod for all request bodies and query params.
- Sanitize generated HTML before Blogger publish.
- Validate URL fields.
- Validate Pinterest image URL is public HTTPS.
- Validate Blogger URL before using it as Pinterest link.

### 11.4 Content Safety

- Block configured prohibited categories.
- Add prompt rules to avoid unsafe or policy-risk content.
- Run post-prompt validation before auto-publishing.
- Keep an audit trail when auto-publish is blocked.

## 12. Rate Limiting

### 12.1 App-Level Rate Limits

MVP implementation:

- Use PostgreSQL-backed rate limit counters in `rate_limit_events` or a small `rate_limit_buckets` table.
- Apply limits by `userId`, IP, route group, and provider action.

Suggested limits:

- Login/signup: strict IP-based limits.
- Manual AI generation: per-user daily limit.
- Manual Blogger publish: per-user hourly limit.
- Manual Pinterest Pin creation: per-user hourly limit.
- Retry failed job: per-job cooldown.

### 12.2 Provider-Level Throttling

Gemini:

- Limit concurrent generation jobs per Gemini account.
- Back off on `429`.
- Track request count per user/project/model.

Blogger:

- Serialize publish operations per Blogger account in MVP.
- Back off on quota or transient errors.

Pinterest:

- Serialize Pin creation per Pinterest account in MVP.
- Prevent duplicate Pin creation on retry.

### 12.3 Abuse Prevention

- Admin can pause a project.
- Block rapid repeated manual retries.
- Detect repeated provider rejections.
- Detect repeated content policy failures.
- Require manual review after repeated failures.

## 13. Error Handling

### 13.1 Error Taxonomy

```ts
type AppErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "VALIDATION_ERROR"
  | "SETUP_INCOMPLETE"
  | "GEMINI_QUOTA_EXCEEDED"
  | "GEMINI_OUTPUT_INVALID"
  | "BLOGGER_TOKEN_EXPIRED"
  | "BLOGGER_PUBLISH_FAILED"
  | "PINTEREST_TOKEN_EXPIRED"
  | "PINTEREST_BOARD_INVALID"
  | "PINTEREST_PIN_FAILED"
  | "IMAGE_GENERATION_FAILED"
  | "IMAGE_URL_NOT_PUBLIC"
  | "JOB_LOCKED"
  | "DUPLICATE_JOB"
  | "INTERNAL_ERROR";
```

### 13.2 Error Response Rules

- Client receives safe error code and friendly message.
- Internal logs receive sanitized metadata.
- Provider response bodies are stored only after redaction.
- Secrets, tokens, API keys, and authorization headers are never logged.

### 13.3 Failure Status Mapping

- Missing setup: job `SKIPPED`, retry not eligible until user fixes setup.
- Invalid AI output: job `FAILED`, retry eligible after repair prompt or manual retry.
- Quota exceeded: job `RETRY_SCHEDULED`.
- OAuth revoked: job `FAILED`, retry not eligible until reconnect.
- Blogger published but Pinterest failed: job `FAILED`, retry eligible from Pinterest step.
- Pinterest created but local finalization failed: reconcile Pin before retry.

## 14. Retry Logic

### 14.1 Retry Policy

Default:

- Max attempts per step: 3.
- Backoff: 5 minutes, 30 minutes, 2 hours.
- Quota backoff: next safe daily window or provider retry hint.
- Manual retry allowed after max attempts if safe.

Retryable:

- Network timeout.
- Provider `5xx`.
- Provider `429`.
- Temporary image upload failure.
- Invalid AI JSON after one repair attempt.

Not retryable without user action:

- Invalid credentials.
- Revoked OAuth token.
- Missing Blogger blog.
- Missing Pinterest board.
- Content safety block.
- Image URL not public after upload failure due to configuration.

### 14.2 Idempotency Strategy

Daily job:

- Unique key: `automationOrderId + runDateIst`.

Blogger publish:

- Before publishing, check if `posts.bloggerPostId` exists.
- If exists, fetch post status instead of creating a new post.
- Store generated slug/title and job ID.

Pinterest Pin:

- Before creating Pin, check if `pinterest_pins.pinterestPinId` exists.
- If exists, do not create another Pin.
- If provider supports idempotency headers for the operation, pass `job.idempotencyKey`.

AI generation:

- Store prompt hash and generated output.
- Do not regenerate successful blog content on publish retry unless user chooses regenerate.

### 14.3 Resume Rules

- If content generation succeeded, resume from image step.
- If image upload succeeded, resume from Blogger step.
- If Blogger publish succeeded, resume from Pinterest step.
- If Pinterest Pin succeeded, resume finalization only.

## 15. Logging

### 15.1 Log Types

Application logs:

- Vercel runtime logs for request-level debugging.

Database logs:

- `publishing_jobs`: job-level status.
- `publishing_job_steps`: step timeline.
- `ai_generation_logs`: Gemini request metadata.
- `error_logs`: redacted provider and app errors.
- `audit_logs`: admin and sensitive user actions.

### 15.2 Required Job Step Metadata

Each step log should include:

- `jobId`
- `stepKey`
- `status`
- `attempt`
- `provider`
- `startedAt`
- `completedAt`
- `durationMs`
- `message`
- `metadata`

### 15.3 Correlation IDs

- Every job has `idempotencyKey`.
- Every external API call includes a generated `correlationId` in local logs.
- Error responses to UI include `correlationId` so support can find logs.

### 15.4 Redaction Rules

Redact:

- API keys.
- Access tokens.
- Refresh tokens.
- Authorization headers.
- OAuth codes.
- Full request headers.
- User cookies.

Allow:

- Provider name.
- Status code.
- Sanitized error code.
- Endpoint category.
- Retry hint.
- Token expiry timestamp.

## 16. Deployment Plan

### 16.1 Supabase Setup

1. Create Supabase project.
2. Enable Supabase Auth email/password.
3. Copy Supabase URL and anon key.
4. Copy service role key only for server-side use.
5. Configure database connection strings:
   - `DATABASE_URL` for pooled runtime.
   - `DIRECT_URL` for migrations.
6. Create storage bucket for generated images if using Supabase Storage.
7. Configure bucket public access or signed public delivery strategy for Pinterest-readable images.

### 16.2 Prisma Setup

1. Create `prisma/schema.prisma`.
2. Add models and enums.
3. Run `npx prisma migrate dev` locally.
4. Run `npx prisma migrate deploy` in Vercel build/deployment pipeline.
5. Generate Prisma client with `npx prisma generate`.

### 16.3 OAuth App Setup

Google/Blogger:

- Create Google Cloud OAuth client.
- Enable Blogger API.
- Add redirect URI: `${NEXT_PUBLIC_APP_URL}/api/integrations/blogger/oauth/callback`.
- Request Blogger scope.

Pinterest:

- Create Pinterest developer app.
- Configure redirect URI: `${NEXT_PUBLIC_APP_URL}/api/integrations/pinterest/oauth/callback`.
- Request boards and pins scopes.
- Complete any required app review/access steps.

### 16.4 Vercel Setup

1. Import Git repository into Vercel.
2. Add all environment variables.
3. Set framework preset to Next.js.
4. Configure build command:

```text
npx prisma generate && next build
```

5. Configure migration command in CI/CD or manual release step:

```text
npx prisma migrate deploy
```

6. Add `vercel.json` cron config.
7. Deploy preview.
8. Test OAuth callbacks using preview URL if provider allows it.
9. Promote production.
10. Verify cron appears in Vercel dashboard.

### 16.5 Environment Variables by Environment

Development:

- Local Supabase or dev Supabase project.
- Local OAuth redirect URIs.
- Test provider credentials.

Preview:

- Preview Supabase project or isolated schema.
- Preview OAuth redirect URIs when possible.
- Cron disabled or guarded by separate secret.

Production:

- Production Supabase.
- Production OAuth apps.
- Production `CRON_SECRET`.
- Strong `APP_ENCRYPTION_KEY`.

## 17. Testing Plan

### 17.1 Unit Tests

Test:

- Zod validators.
- Prompt builders.
- AI output parsers.
- HTML sanitizer/formatter.
- Encryption/decryption helpers.
- Retry policy.
- Job status transitions.
- Idempotency key generation.
- Provider error mapping.

Tools:

- Vitest or Jest.
- TypeScript strict mode.

### 17.2 Integration Tests

Test with mocked providers:

- Gemini valid response.
- Gemini malformed JSON response.
- Gemini quota error.
- Blogger publish success.
- Blogger token refresh.
- Blogger permission failure.
- Pinterest board list success.
- Pinterest Pin creation success.
- Pinterest invalid image URL failure.
- Cron creates one job per order per IST date.
- Retry resumes from failed step.

### 17.3 Database Tests

Test:

- Unique job per order/date.
- Project ownership constraints.
- Cascade deletion/archive behavior.
- Job lock acquisition under concurrent requests.
- Retry query selects due jobs only.

### 17.4 End-to-End Tests

Use Playwright for:

- Signup/login.
- Create project.
- Save Gemini API key.
- Connect mocked Blogger.
- Connect mocked Pinterest.
- Select board.
- Create automation order.
- Run manual test job.
- View logs.
- Retry failed job.

### 17.5 Security Tests

Test:

- Unauthenticated API access blocked.
- Cross-user project access blocked.
- Admin routes blocked for normal users.
- Cron route blocked without secret.
- Secrets not returned in API responses.
- Logs redact tokens and keys.
- OAuth state validation rejects tampered state.

### 17.6 Manual Production Smoke Tests

Before launch:

- Validate real Gemini key.
- Publish Blogger draft to a test blog.
- Create Pinterest Pin to a test board.
- Confirm Pin destination link equals Blogger URL.
- Confirm generated image is publicly accessible.
- Confirm job logs show all steps.
- Confirm retry does not duplicate Blogger post or Pin.

## 18. Scalability Plan

### 18.1 MVP Scale

MVP can run with:

- Vercel-hosted Next.js app.
- Supabase PostgreSQL.
- Prisma.
- DB-backed job state.
- Vercel Cron once per day.
- Sequential or limited-concurrency job execution.

Recommended initial limits:

- Max active projects per user: configurable.
- Max one daily automation order per project.
- Max one Pin per post.
- Max concurrent jobs per provider account: 1.

### 18.2 Near-Term Scale

When daily job count grows:

- Change cron route to enqueue jobs only.
- Add a dedicated worker route or background worker platform.
- Process jobs in batches with concurrency limits.
- Add retry worker for `RETRY_SCHEDULED` jobs.
- Add provider-level rate queues.
- Use pagination and indexes for dashboard queries.

### 18.3 Long-Term Scale

Future architecture:

```text
Vercel Cron
  -> enqueue due jobs
  -> queue service
  -> worker fleet
  -> provider adapters
  -> Supabase PostgreSQL
  -> analytics warehouse
```

Potential upgrades:

- Managed queue such as Inngest, Trigger.dev, QStash, or Cloud Tasks.
- Separate worker service for long-running generation/publishing.
- Read replicas for analytics dashboards.
- Object storage CDN for generated images.
- Provider-specific rate-limit scheduler.
- Per-tenant usage quotas and billing.
- Analytics event pipeline.

### 18.4 Database Scaling

- Keep job logs partitionable by date in future.
- Archive old raw AI responses after retention period.
- Add indexes for high-cardinality filters.
- Avoid unbounded JSON queries on hot paths.
- Use cursor pagination for job and post lists.
- Monitor Prisma connection usage on Vercel.

### 18.5 Provider Scaling

Gemini:

- Track quota by user key and model.
- Spread jobs over time if user later supports multiple schedules.
- Prefer stable models for production automation.

Blogger:

- Serialize publish operations per account.
- Cache blog list and refresh on demand.

Pinterest:

- Cache boards.
- Serialize Pin creation per account.
- Add compliance monitoring before increasing Pin volume.

## Implementation Milestones

Milestone 1: Foundation

- Next.js app setup.
- Supabase Auth.
- Prisma schema and migrations.
- Protected dashboard shell.

Milestone 2: Integrations

- Gemini key validation.
- Blogger OAuth and blog selection.
- Pinterest OAuth and board selection.

Milestone 3: Content Generation

- Topic generation.
- Blog package generation.
- SEO scoring.
- Image prompt/image flow.

Milestone 4: Publishing

- Blogger publish service.
- Pinterest Pin service.
- Public image storage.

Milestone 5: Automation

- Automation orders.
- Vercel Cron.
- Job runner.
- Logs and retry.

Milestone 6: Hardening

- Security review.
- Rate limits.
- Admin dashboard.
- E2E tests.
- Production smoke test.

## References

- Vercel Cron Jobs: https://vercel.com/docs/cron-jobs
- Vercel Cron management and `CRON_SECRET`: https://vercel.com/docs/cron-jobs/manage-cron-jobs
- Blogger API usage and OAuth: https://developers.google.com/blogger/docs/3.0/using
- Blogger Posts insert: https://developers.google.com/blogger/docs/3.0/reference/posts/insert
- Pinterest create boards and Pins: https://developer.pinterest.com/docs/content/
- Gemini API rate limits: https://ai.google.dev/gemini-api/docs/rate-limits
- Gemini API models: https://ai.google.dev/gemini-api/docs/models
- Supabase Auth: https://supabase.com/docs/guides/auth
- Prisma with Supabase: https://supabase.com/partners/integrations/prisma

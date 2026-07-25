# Daily 9:00 AM IST Automation System: PinBlog AI Automator

## Document Metadata

- Product: PinBlog AI Automator
- Role: Automation engineer
- Scheduler: Vercel Cron
- Cron route: `/api/cron/daily-post`
- User-facing run time: 9:00 AM IST
- UTC run time: 3:30 AM UTC
- Cron expression: `30 3 * * *`
- Core workflow: Gemini blog generation -> image generation/upload -> Blogger publish -> Pinterest Pin creation -> dashboard status

## 1. Cron Schedule

Vercel Cron runs on UTC. The product requirement is daily publishing at 9:00 AM IST.

Conversion:

```text
IST = UTC + 05:30
9:00 AM IST = 3:30 AM UTC
Cron schedule = 30 3 * * *
```

Vercel route:

```text
GET /api/cron/daily-post
```

Required authentication:

```text
Authorization: Bearer ${CRON_SECRET}
```

## 2. Vercel Cron Config

`vercel.json`:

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

Environment variables:

```text
CRON_SECRET=
DATABASE_URL=
DIRECT_URL=
APP_ENCRYPTION_KEY=
GEMINI_DEFAULT_MODEL=
NEXT_PUBLIC_APP_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
PINTEREST_CLIENT_ID=
PINTEREST_CLIENT_SECRET=
SUPABASE_SERVICE_ROLE_KEY=
```

## 3. End-To-End Workflow

```text
1. Vercel Cron triggers /api/cron/daily-post at 3:30 AM UTC
2. API verifies CRON_SECRET
3. System calculates current date in Asia/Kolkata
4. Fetch active automation orders due for 09:00 IST
5. Create one publishing job per order per IST date
6. Lock job to prevent duplicate processing
7. Generate blog topic using Gemini
8. Generate SEO blog post using Gemini
9. Generate blog image prompt and image
10. Upload image to storage
11. Insert image into Blogger HTML
12. Publish blog on Blogger
13. Save Blogger post ID and Blogger post URL
14. Generate Pinterest Pin title, description, hashtags, and image prompt
15. Create Pinterest Pin on selected board
16. Attach Blogger post URL as Pinterest destination link
17. Save Pinterest Pin ID and URL
18. Save logs and final job status
19. Dashboard displays completed or failed status
```

## 4. Data Model Requirements

Core tables:

- `automation_orders`
- `publishing_jobs`
- `posts`
- `seo_metadata`
- `blog_images`
- `pinterest_pins`
- `publishing_accounts`
- `pinterest_boards`
- `ai_generation_logs`
- `error_logs`

Important invariants:

```text
publishing_jobs is unique by automation_order_id + run_date_ist
pinterest_pins.destination_url must equal posts.blogger_post_url
Pinterest Pin creation cannot start until Blogger URL exists
Retries must not create duplicate Blogger posts or duplicate Pinterest Pins
```

## 5. Job Status Design

## Job-Level Statuses

Use `publishing_jobs.status`:

- `queued`: job created but not started.
- `running`: job is actively executing.
- `completed`: Blogger post and Pinterest Pin completed.
- `failed`: job failed and needs user/admin attention.
- `retry_scheduled`: retry is planned for a later time.
- `skipped`: job did not run because setup was incomplete or duplicate found.
- `cancelled`: user/admin cancelled before completion.

## Current Step Values

Use `publishing_jobs.current_step`:

- `validate_setup`
- `generate_topic`
- `generate_blog_post`
- `generate_seo_metadata`
- `generate_blog_image_prompt`
- `generate_blog_image`
- `upload_image`
- `insert_image_into_html`
- `publish_blogger`
- `save_blogger_url`
- `generate_pinterest_assets`
- `create_pinterest_pin`
- `save_pinterest_url`
- `finalize`

## Step-Level Statuses

If using a separate `publishing_job_steps` table in future:

- `pending`
- `running`
- `completed`
- `failed`
- `skipped`

For MVP, step details can be stored in `publishing_jobs.job_metadata.steps` or `error_logs`, but a separate step table is better for dashboard timelines.

## 6. Logs Table Design

Existing log tables:

- `ai_generation_logs`
- `error_logs`
- `publishing_jobs`

Recommended additional table for detailed job timelines:

```sql
create table public.publishing_job_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  automation_order_id uuid references public.automation_orders(id) on delete set null,
  publishing_job_id uuid not null references public.publishing_jobs(id) on delete cascade,
  step_key text not null,
  status text not null check (status in ('pending', 'running', 'completed', 'failed', 'skipped')),
  provider text,
  message text,
  error_code text,
  retryable boolean not null default false,
  attempt integer not null default 1,
  duration_ms integer,
  metadata jsonb not null default '{}'::jsonb,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create index idx_publishing_job_logs_job_step
  on public.publishing_job_logs (publishing_job_id, step_key, attempt);

create index idx_publishing_job_logs_user_created
  on public.publishing_job_logs (user_id, created_at desc);

create index idx_publishing_job_logs_status
  on public.publishing_job_logs (status, created_at desc);
```

Log event examples:

```json
{
  "stepKey": "publish_blogger",
  "status": "completed",
  "provider": "blogger",
  "message": "Blogger post published.",
  "metadata": {
    "bloggerPostId": "123456",
    "bloggerPostUrl": "https://example.blogspot.com/2026/05/post.html"
  }
}
```

```json
{
  "stepKey": "create_pinterest_pin",
  "status": "failed",
  "provider": "pinterest",
  "errorCode": "IMAGE_URL_NOT_PUBLIC",
  "retryable": false,
  "message": "Pinterest image URL is not publicly accessible."
}
```

## 7. Active Automation Order Query

Fetch orders:

```sql
select *
from public.automation_orders
where automation_status = 'active'
  and timezone = 'Asia/Kolkata'
  and schedule_time = '09:00:00'
  and (next_run_at is null or next_run_at <= now());
```

Application-level filters:

- Project must be active.
- Gemini account connected.
- Blogger account connected.
- Pinterest account connected.
- Blogger blog ID present.
- Pinterest board ID present.
- Ads readiness must pass if required for auto-publish.

Duplicate prevention:

```sql
insert into public.publishing_jobs (
  user_id,
  project_id,
  automation_order_id,
  job_type,
  status,
  run_date_ist,
  schedule_time,
  timezone,
  idempotency_key
)
values (...)
on conflict (automation_order_id, run_date_ist)
do nothing;
```

## 8. Retry Logic

## Retryable Failures

Retry automatically:

- Gemini temporary `5xx`.
- Gemini rate limit/quota when retry window is reasonable.
- Blogger temporary `5xx`.
- Pinterest temporary `5xx`.
- Network timeout.
- Image storage temporary failure.
- Database finalization failure after provider call, with reconciliation.

Do not retry automatically:

- Invalid Gemini API key.
- Blogger OAuth revoked.
- Pinterest OAuth revoked.
- Missing Blogger blog ID.
- Missing Pinterest board ID.
- SEO score below threshold.
- Ads readiness blocker.
- Image URL not public due to bad configuration.
- Destination URL mismatch.
- Duplicate Blogger post or Pin already created.

## Backoff Policy

Default:

```text
attempt 1: initial cron run
attempt 2: +5 minutes
attempt 3: +30 minutes
attempt 4: +2 hours
after attempt 4: manual retry only
```

Quota backoff:

- If Gemini returns quota/rate-limit response, mark `retry_scheduled`.
- Use provider retry hint if available.
- If no retry hint exists, schedule retry for the next daily window or pause until user action depending on quota type.

Manual retry:

- User can retry failed jobs from dashboard.
- Retry resumes from the failed step.
- Retry must check existing external IDs before making external create calls.

## 9. Failure Handling

## Setup Failure

Examples:

- Gemini account missing.
- Blogger account missing.
- Pinterest board missing.

Behavior:

- Mark job `skipped` or `failed` depending on whether a job had started.
- Save error in `error_logs`.
- Show dashboard CTA to complete setup.
- Do not call external APIs.

## Gemini Free Model Quota Handling

Likely issues:

- Requests per minute limit.
- Tokens per minute limit.
- Requests per day limit.
- Model unavailable.
- Invalid API key.

Behavior:

- On `429`, save `GEMINI_QUOTA_EXCEEDED`.
- Mark step failed or `retry_scheduled`.
- Store model name in `ai_generation_logs`.
- Store sanitized provider error metadata.
- Do not repeatedly retry immediately.
- Do not run many jobs concurrently for the same Gemini key.
- If daily quota appears exhausted, schedule next run for next day and notify user.

User-facing messages:

- `Gemini quota limit reached. The job will retry after the provider limit resets.`
- `Gemini API key is invalid. Update your Gemini settings.`
- `Gemini model is unavailable. Choose another model or retry later.`

## Image Failure

Possible failures:

- Image prompt generation failed.
- Image generation unavailable.
- Image storage upload failed.
- Public URL not accessible.
- Image format unsupported.

Behavior:

- If image is required, fail job before Blogger publish.
- If image is optional and user allows publishing without image, skip image step and continue.
- Pinterest Pin creation requires public `pinterest_image_url`; if missing, fail at Pinterest step.

User-facing messages:

- `Image generation failed. Retry image step or provide an image URL.`
- `Image uploaded but is not publicly accessible. Check storage settings.`

## Blogger Fail Case

Possible failures:

- Blogger OAuth token expired and refresh failed.
- Missing Blogger scope.
- Blog ID not found.
- Permission denied.
- Blogger API validation error.
- Blogger API quota/rate limit.
- Blogger service unavailable.

Behavior:

- If token refresh succeeds, retry once inside same step.
- If permission/scope issue, fail and require reconnect.
- If API `5xx`, schedule retry.
- If no `blogger_post_id` exists, retry publish can create post.
- If `blogger_post_id` exists, retry must fetch/reconcile existing post instead of creating duplicate.
- Pinterest step must not run unless `blogger_post_url` exists.

User-facing messages:

- `Blogger connection expired. Reconnect Blogger to continue.`
- `Selected Blogger blog is unavailable. Choose a blog again.`
- `Blogger publishing failed. Retry after reviewing the error.`

## Pinterest Fail Case

Possible failures:

- Pinterest OAuth token expired and refresh failed.
- Missing `pins:write` scope.
- Board not found.
- Image URL invalid or not public.
- Pinterest API validation error.
- Pinterest rate limit.
- Pinterest service unavailable.

Behavior:

- Blogger post remains published.
- Mark job failed at `create_pinterest_pin`.
- Retry only from Pinterest step.
- Do not create duplicate Pin if `pinterest_pin_id` already exists.
- If board invalid, require user to select a board before retry.
- Destination URL must always equal Blogger post URL.

User-facing messages:

- `Pinterest board is no longer accessible. Select a new board.`
- `Pinterest image URL is not publicly accessible.`
- `Pinterest Pin creation failed. Blogger post is published, but Pin was not created.`

## 10. API Route Structure

```text
app/api/
  cron/
    daily-post/route.ts
  publishing/
    jobs/route.ts
    jobs/[jobId]/route.ts
    jobs/[jobId]/retry/route.ts
    jobs/[jobId]/cancel/route.ts
  automation-orders/
    route.ts
    [orderId]/route.ts
    [orderId]/run-test/route.ts
  ai/
    topics/generate/route.ts
    blogs/generate/route.ts
    seo/generate/route.ts
    images/prompt/route.ts
  blogger/
    posts/publish/route.ts
  pinterest/
    pins/generate-assets/route.ts
    pins/create/route.ts
```

Cron route response:

```json
{
  "ok": true,
  "data": {
    "runDateIst": "2026-05-26",
    "processed": 12,
    "created": 10,
    "skipped": 2,
    "completed": 8,
    "failed": 2
  }
}
```

Job detail route response:

```json
{
  "ok": true,
  "data": {
    "job": {
      "id": "job_001",
      "status": "completed",
      "currentStep": "finalize",
      "bloggerPostUrl": "https://example.blogspot.com/2026/05/post.html",
      "pinterestPinUrl": "https://www.pinterest.com/pin/123456/"
    },
    "logs": [
      {
        "stepKey": "publish_blogger",
        "status": "completed",
        "message": "Blogger post published."
      }
    ]
  }
}
```

Retry route request:

```json
{
  "retryFromStep": "create_pinterest_pin"
}
```

## 11. Pseudo-Code

## Cron Route Handler

```ts
// app/api/cron/daily-post/route.ts
export const runtime = "nodejs";

export async function GET(req: Request) {
  requireCronSecret(req);

  const runDateIst = getDateInTimezone(new Date(), "Asia/Kolkata");
  const dueOrders = await automationOrderService.findDueOrders({
    scheduleTime: "09:00:00",
    timezone: "Asia/Kolkata",
    now: new Date()
  });

  const summary = {
    runDateIst,
    processed: dueOrders.length,
    created: 0,
    skipped: 0,
    completed: 0,
    failed: 0
  };

  for (const order of dueOrders) {
    const job = await publishingJobService.createDailyJobOnce({
      order,
      runDateIst,
      idempotencyKey: `daily:${order.id}:${runDateIst}`
    });

    if (!job.created) {
      summary.skipped += 1;
      continue;
    }

    summary.created += 1;

    const lock = await publishingJobService.acquireLock(job.id);
    if (!lock.acquired) {
      summary.skipped += 1;
      continue;
    }

    try {
      await dailyPostRunner.run(job.id);
      summary.completed += 1;
    } catch (error) {
      await publishingJobService.handleFailure(job.id, error);
      summary.failed += 1;
    } finally {
      await publishingJobService.releaseLock(job.id);
    }
  }

  return Response.json({ ok: true, data: summary });
}
```

## Daily Post Runner

```ts
export async function runDailyPostJob(jobId: string) {
  const ctx = await loadJobContext(jobId);

  await updateJob(jobId, {
    status: "running",
    currentStep: "validate_setup",
    startedAt: new Date()
  });

  await validateSetup(ctx);

  await runStep(ctx, "generate_topic", async () => {
    ctx.topic = await geminiService.generateTopic(ctx.order);
  });

  await runStep(ctx, "generate_blog_post", async () => {
    ctx.blogPackage = await geminiService.generateBlogPost({
      order: ctx.order,
      topic: ctx.topic
    });
    ctx.post = await postService.saveGeneratedPost(ctx.blogPackage, ctx);
  });

  await runStep(ctx, "generate_seo_metadata", async () => {
    ctx.seo = await seoService.generateAndScore(ctx.post.id);
    if (ctx.seo.score < ctx.order.minSeoScore) {
      throw new NonRetryableJobError(
        "SEO_SCORE_TOO_LOW",
        "Generated post did not meet the SEO threshold."
      );
    }
  });

  await runStep(ctx, "generate_blog_image_prompt", async () => {
    ctx.imagePrompt = await geminiService.generateImagePrompt(ctx.post.id);
  });

  await runStep(ctx, "generate_blog_image", async () => {
    ctx.generatedImage = await imageService.generateImage(ctx.imagePrompt);
  });

  await runStep(ctx, "upload_image", async () => {
    ctx.image = await imageService.uploadPublicImage({
      generatedImage: ctx.generatedImage,
      postId: ctx.post.id
    });
  });

  await runStep(ctx, "insert_image_into_html", async () => {
    ctx.post.articleHtml = bloggerHtmlService.insertImage({
      html: ctx.post.articleHtml,
      imageUrl: ctx.image.blogImageUrl,
      altText: ctx.image.altText
    });
    await postService.updateArticleHtml(ctx.post.id, ctx.post.articleHtml);
  });

  await runStep(ctx, "publish_blogger", async () => {
    ctx.bloggerPost = await bloggerService.publishPost({
      accountId: ctx.order.bloggerAccountId,
      blogId: ctx.order.bloggerBlogId,
      post: ctx.post,
      isDraft: ctx.order.draftMode
    });
    await postService.saveBloggerResult(ctx.post.id, ctx.bloggerPost);
  });

  await runStep(ctx, "save_blogger_url", async () => {
    if (!ctx.bloggerPost.url) {
      throw new RetryableJobError("BLOGGER_URL_MISSING", "Blogger did not return a post URL.");
    }
    ctx.post.bloggerPostUrl = ctx.bloggerPost.url;
  });

  await runStep(ctx, "generate_pinterest_assets", async () => {
    ctx.pinAssets = await geminiService.generatePinterestAssets({
      post: ctx.post,
      bloggerPostUrl: ctx.post.bloggerPostUrl,
      boardName: ctx.board.name
    });

    if (ctx.pinAssets.destinationUrl !== ctx.post.bloggerPostUrl) {
      throw new NonRetryableJobError(
        "DESTINATION_URL_MISMATCH",
        "Pinterest destination URL must match Blogger post URL."
      );
    }
  });

  await runStep(ctx, "create_pinterest_pin", async () => {
    ctx.pin = await pinterestService.createPin({
      accountId: ctx.order.pinterestAccountId,
      boardId: ctx.order.pinterestBoardId,
      title: ctx.pinAssets.title,
      description: ctx.pinAssets.description,
      imageUrl: ctx.image.pinterestImageUrl,
      destinationUrl: ctx.post.bloggerPostUrl
    });
    await pinterestPinService.saveCreatedPin(ctx.post.id, ctx.pin);
  });

  await runStep(ctx, "finalize", async () => {
    await publishingJobService.complete(jobId, {
      bloggerPostUrl: ctx.post.bloggerPostUrl,
      pinterestPinUrl: ctx.pin.url
    });
    await automationOrderService.scheduleNextRun(ctx.order.id);
  });
}
```

## Step Wrapper

```ts
async function runStep(ctx: JobContext, stepKey: string, fn: () => Promise<void>) {
  const startedAt = new Date();
  await logStep({
    ctx,
    stepKey,
    status: "running",
    startedAt
  });

  await updateJob(ctx.job.id, { currentStep: stepKey });

  try {
    await fn();
    await logStep({
      ctx,
      stepKey,
      status: "completed",
      startedAt,
      completedAt: new Date()
    });
  } catch (error) {
    const normalized = normalizeJobError(error);
    await logStep({
      ctx,
      stepKey,
      status: "failed",
      provider: normalized.provider,
      errorCode: normalized.code,
      retryable: normalized.retryable,
      message: normalized.publicMessage,
      startedAt,
      completedAt: new Date()
    });
    throw normalized;
  }
}
```

## Failure Handler

```ts
export async function handleFailure(jobId: string, error: NormalizedJobError) {
  const retryPlan = buildRetryPlan(error);

  await prisma.errorLog.create({
    data: {
      userId: error.userId,
      projectId: error.projectId,
      automationOrderId: error.automationOrderId,
      publishingJobId: jobId,
      provider: error.provider,
      source: error.stepKey,
      errorCode: error.code,
      errorMessage: error.publicMessage,
      retryable: retryPlan.retryable,
      retryCount: error.retryCount,
      metadata: error.safeMetadata
    }
  });

  await prisma.publishingJob.update({
    where: { id: jobId },
    data: {
      status: retryPlan.retryable ? "retry_scheduled" : "failed",
      retryEligible: retryPlan.retryable,
      nextRetryAt: retryPlan.nextRetryAt,
      failedAt: new Date(),
      failureCode: error.code,
      failureMessage: error.publicMessage
    }
  });
}
```

## 12. Dashboard Status Design

Dashboard widgets:

- Today's automation status.
- Current step.
- Blogger publish status.
- Pinterest Pin status.
- Next scheduled run.
- Failed job alert.
- Retry action.
- Setup warnings.

Status examples:

```json
{
  "today": {
    "status": "completed",
    "currentStep": "finalize",
    "bloggerPostUrl": "https://example.blogspot.com/2026/05/post.html",
    "pinterestPinUrl": "https://www.pinterest.com/pin/123456/",
    "completedAt": "2026-05-26T03:42:00.000Z"
  }
}
```

```json
{
  "today": {
    "status": "failed",
    "currentStep": "create_pinterest_pin",
    "failureCode": "IMAGE_URL_NOT_PUBLIC",
    "failureMessage": "Pinterest image URL is not publicly accessible.",
    "retryEligible": false,
    "bloggerPostUrl": "https://example.blogspot.com/2026/05/post.html"
  }
}
```

## 13. Security And Idempotency

Security:

- Cron route requires `CRON_SECRET`.
- OAuth tokens and Gemini API keys are encrypted at rest.
- Logs must redact secrets.
- Admin/user dashboard APIs must enforce ownership.

Idempotency:

- One job per `automation_order_id + run_date_ist`.
- One Blogger post per job.
- One Pinterest Pin per job in MVP.
- Check `blogger_post_id` before Blogger retry.
- Check `pinterest_pin_id` before Pinterest retry.

## 14. Operational Notes

Vercel serverless limits:

- If job count or generation time grows, cron should enqueue jobs instead of processing all jobs inline.
- MVP can process small batches inline with strict timeout controls.
- Scale path should move job execution to a queue/worker such as Inngest, Trigger.dev, QStash, or a dedicated worker.

Recommended batch limits:

- Start with 5 to 10 jobs per cron execution.
- Limit concurrent Gemini calls per API key to 1.
- Limit concurrent Blogger publishes per Blogger account to 1.
- Limit concurrent Pinterest Pin creates per Pinterest account to 1.

## 15. Acceptance Criteria

- Vercel Cron is configured with `30 3 * * *`.
- `/api/cron/daily-post` rejects requests without valid `CRON_SECRET`.
- Active automation orders are fetched for `09:00:00` and `Asia/Kolkata`.
- A duplicate cron call does not create duplicate jobs.
- Gemini topic and blog generation are logged.
- Image is generated/uploaded or safely failed/skipped based on settings.
- Blogger HTML includes the image when image is ready.
- Blogger post URL is saved to `posts.blogger_post_url`.
- Pinterest Pin is created only after Blogger URL exists.
- Pinterest Pin destination link equals Blogger post URL.
- Pinterest Pin URL is saved to `pinterest_pins.pinterest_pin_url`.
- Dashboard shows completed, failed, skipped, and retry states.
- Retry resumes from failed step without duplicating Blogger posts or Pinterest Pins.


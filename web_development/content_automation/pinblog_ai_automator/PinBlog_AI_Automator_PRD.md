# Product Requirements Document: PinBlog AI Automator

## 1. Product Overview

PinBlog AI Automator is a web app that helps creators, bloggers, niche site owners, and small publishers automate a daily content-to-traffic workflow. The user connects Gemini API, Blogger, and Pinterest. The app generates an SEO-ready blog post, creates or prepares image assets, publishes the post to Blogger, creates a Pinterest Pin for the same post, adds the Pin to a selected Pinterest board, and attaches the Blogger post URL as the Pin destination link.

The product is designed for users who already have a Blogger site with ads or AdSense enabled and want consistent content publishing plus Pinterest referral traffic without manually writing, formatting, publishing, and pinning every day.

The MVP must prioritize safe automation, clear review controls, reliable scheduling, platform compliance, and transparent logs. The product should not promise guaranteed AdSense earnings, ranking, clicks, or traffic. It should position itself as a workflow automation tool for content production and distribution.

## 2. Problem Statement

Bloggers who rely on Pinterest traffic and ad monetization face a repeated daily workflow:

- Research a topic and keywords.
- Write a useful blog post.
- Create SEO metadata, headings, labels, and alt text.
- Create or source blog images.
- Format and publish the post on Blogger.
- Create a Pinterest Pin with title, description, image, board, and destination link.
- Track whether each automation step succeeded.

This process is time-consuming, inconsistent, and error-prone. Many users stop publishing consistently because each post requires multiple tools and manual platform switching. If a Blogger post is published but the Pinterest Pin fails, traffic generation is incomplete. If the Pin is created without the Blogger destination URL, monetization traffic is lost. If content is low quality or policy-risky, the blog may fail SEO or ad-readiness expectations.

PinBlog AI Automator solves this by turning the full workflow into a scheduled, logged, user-configurable automation.

## 3. Target Users

Primary users:

- Solo bloggers using Blogger as their publishing platform.
- Pinterest marketers promoting niche blog content.
- Small website owners with AdSense or other display ads already enabled.
- Affiliate/content creators who want daily blog content and Pinterest distribution.
- Non-technical users who can provide API keys and connect OAuth accounts.

Secondary users:

- Agencies managing multiple Blogger and Pinterest accounts for clients.
- Admins who monitor system reliability, quota usage, and failed jobs.
- Power users who want reusable content templates, prompts, and scheduling rules.

User skill level:

- Basic users understand topics, niches, boards, and blog categories.
- Intermediate users understand SEO keywords, Blogger labels, and Pinterest descriptions.
- Advanced users understand API quotas, OAuth scopes, cron schedules, and retry logs.

## 4. Main Goals

Business goals:

- Help users publish consistent SEO blog content on Blogger.
- Help users create Pinterest Pins that point back to the published Blogger post.
- Reduce manual time spent on writing, formatting, publishing, and pin creation.
- Improve user retention through daily automation, visible logs, and easy retry controls.
- Create an MVP that can later support paid plans, multiple projects, and analytics.

User goals:

- Connect Gemini, Blogger, and Pinterest once.
- Configure a niche, topic rules, language, tone, and Pinterest board.
- Let the system run daily at 9:00 AM IST.
- Receive a published Blogger URL and Pinterest Pin URL.
- Verify that the post is SEO-ready and ad-safe before or after publishing.
- See clear success/failure status for each automation step.

Product success metrics:

- Percentage of active automation orders that complete successfully.
- Average number of successful Blogger posts per user per week.
- Average number of successful Pinterest Pins per user per week.
- Retry success rate after failed jobs.
- User activation rate from signup to first successful automation.
- Reduction in manual steps required to publish and pin a post.

## 5. User Roles

Visitor:

- Can view landing page and pricing/feature information.
- Can sign up or log in.

Standard user:

- Can create and manage projects.
- Can add Gemini API key.
- Can connect Blogger account.
- Can connect Pinterest account.
- Can select Blogger blog and Pinterest board.
- Can create automation orders.
- Can generate drafts manually.
- Can run SEO/ad readiness checks.
- Can view logs and retry failed jobs.

Admin:

- Can view all users and projects.
- Can view job health, failed jobs, error rates, and quota warnings.
- Can disable abusive or risky accounts.
- Can inspect system logs without exposing plaintext user secrets.
- Can manage global prompt templates and blocked content categories.

Support/admin read-only role, future:

- Can view user job status and error summaries.
- Cannot access API keys, OAuth refresh tokens, or private generated content unless explicitly authorized.

## 6. Core Features

Account and authentication:

- Email/password or magic-link login.
- User profile with timezone, default language, and notification preferences.
- Secure storage of API credentials and OAuth tokens.

Project management:

- A project represents one blog automation setup.
- Each project includes niche, target audience, language, tone, Blogger account, Blogger blog, Pinterest account, Pinterest board, schedule, and content rules.

Gemini setup:

- User can save Gemini API key.
- System validates key with a low-cost test request.
- User can choose supported model from a controlled list.
- System records quota/rate-limit failures and shows actionable messages.

Blogger integration:

- User connects Google/Blogger using OAuth.
- User selects a Blogger blog.
- System publishes posts with title, HTML content, labels, images, and draft/publish mode.
- System stores returned Blogger post ID and URL.

Pinterest integration:

- User connects Pinterest using OAuth.
- User selects a board.
- System creates Pins with title, description, image media source, board ID, and Blogger post URL as link.
- System stores Pinterest Pin ID and URL when available.

AI blog generation:

- Generate topic or use user-provided topic.
- Generate SEO title, meta description, slug, headings, full article, FAQ, labels, image alt text, Pinterest title, Pinterest description, and image prompt.
- Enforce quality guardrails: originality, factual caution, no fake claims, no keyword stuffing, no prohibited content.

Image and Pin generation:

- Generate image prompts for blog and Pinterest vertical Pins.
- MVP can support either generated images through an image provider or user-provided/public image URLs.
- Required Pinterest image format should be configurable, with 1000x1500 recommended as a product default.

Automation:

- Daily scheduled workflow at 9:00 AM IST.
- Fetch active automation orders.
- Generate blog content.
- Generate or attach image.
- Publish to Blogger.
- Create Pinterest Pin using Blogger URL.
- Save statuses and logs at every step.

Dashboards and logs:

- User dashboard for setup status, next run, recent posts, recent Pins, failures, and checklist status.
- Admin dashboard for system-level job health.
- Publishing logs with step-level timeline and retry buttons.

## 7. Functional Requirements

Authentication:

- The system shall allow users to create an account and log in securely.
- The system shall protect all app pages and APIs except public marketing/auth routes.
- The system shall maintain user sessions securely.

Project setup:

- The system shall allow a user to create multiple projects.
- The system shall require project name, niche, target audience, language, tone, schedule time, timezone, Blogger blog, Pinterest board, and automation status.
- The system shall allow pausing/resuming a project.

Credential management:

- The system shall allow users to add a Gemini API key.
- The system shall validate Gemini credentials before enabling automation.
- The system shall connect Blogger via OAuth and store refresh/access token metadata securely.
- The system shall connect Pinterest via OAuth and store refresh/access token metadata securely.
- The system shall never show plaintext secrets after saving.

Automation order management:

- The system shall allow users to create an automation order for a project.
- The system shall allow frequency selection for MVP as daily only.
- The system shall allow draft mode or auto-publish mode.
- The system shall allow a daily topic source: manual topic queue, AI-generated topic, or keyword list.
- The system shall allow users to set content length, tone, language, and excluded topics.

Content generation:

- The system shall generate a complete blog package with title, slug, article HTML or markdown, meta description, focus keyword, labels, FAQ, image prompt, image alt text, Pinterest title, and Pinterest description.
- The system shall persist raw AI response, normalized parsed output, prompt version, model name, token/error metadata where available, and generation status.
- The system shall validate generated content before publishing.

SEO checklist:

- The system shall score generated content before publish.
- The system shall check title length, meta description, keyword placement, heading structure, FAQ presence, image alt text, readability, duplicate headings, and content depth.
- The system shall block auto-publish if the score is below a configurable threshold.

Blogger publishing:

- The system shall convert generated content into Blogger-compatible HTML.
- The system shall insert image HTML with alt text where image is available.
- The system shall create a Blogger post using the selected blog ID.
- The system shall store Blogger post ID, post URL, publish status, published timestamp, and raw response metadata.
- The system shall support draft mode in MVP.

Pinterest publishing:

- The system shall create a Pinterest Pin only after Blogger publishing succeeds and a Blogger URL exists.
- The system shall use the Blogger post URL as the Pin destination link.
- The system shall use the selected board ID.
- The system shall include Pin title, description, media source, alt text if supported, and link.
- The system shall store Pinterest Pin ID, Pin URL if returned or derivable, board ID, status, and raw response metadata.

Logs and retries:

- The system shall create a publishing job for every automation run.
- The system shall create step-level logs for topic generation, blog generation, image generation, Blogger publish, Pinterest Pin creation, and finalization.
- The system shall allow retry from failed step when safe.
- The system shall use idempotency keys or duplicate checks to avoid publishing duplicate Blogger posts or duplicate Pins.

Notifications:

- The system shall show in-app alerts for failed setup, failed jobs, quota failures, expired tokens, and missing boards.
- Email notifications can be future scope unless needed for MVP.

Admin:

- The system shall allow admins to view job counts by status.
- The system shall allow admins to search users/projects by email, project name, and status.
- The system shall allow admins to view redacted error traces.
- The system shall allow admins to pause risky projects.

## 8. Non-Functional Requirements

Security:

- Encrypt API keys and OAuth tokens at rest.
- Use least-privilege OAuth scopes.
- Never log full API keys, refresh tokens, or access tokens.
- Use server-side environment variables for app credentials.
- Use row-level access controls or equivalent authorization checks so users can only access their own data.

Reliability:

- Each automation step must be independently logged.
- Failed steps must be retryable where platform APIs allow it.
- Duplicate prevention must exist for retries.
- Cron endpoint must be protected with a secret.
- The system must handle Gemini, Blogger, and Pinterest outages gracefully.

Performance:

- User dashboard should load core stats within 2 seconds under normal load.
- Automation jobs may run asynchronously if generation/publishing exceeds serverless execution limits.
- Long tasks should be queue-backed in future; MVP may process sequentially with careful timeout handling.

Scalability:

- Data model must support multiple projects per user.
- Job model must support multiple daily automation orders.
- System should support later migration from Vercel Cron-only execution to a queue/worker service.

Compliance and platform safety:

- The system must avoid spammy Pinterest behavior.
- The system must include content quality and ad-readiness checks.
- The system must not encourage invalid ad clicks or misleading traffic.
- The system must clearly state that traffic and revenue are not guaranteed.

Observability:

- Store structured logs by job and step.
- Track error type, external API status code, retry count, duration, and next retry time.
- Provide admin metrics for success rate, failure rate, and quota errors.

Usability:

- Setup should use a guided checklist.
- Empty states must explain the next action.
- Errors must be user-readable, not only raw API responses.
- Mobile dashboard should support monitoring, pausing, and retrying jobs.

## 9. User Dashboard

Primary dashboard widgets:

- Setup checklist: Gemini connected, Blogger connected, Pinterest connected, board selected, automation active, ads checklist completed.
- Next scheduled run: date/time in user's timezone and IST.
- Today's automation status: pending, running, completed, failed, skipped.
- Recent Blogger posts: title, publish date, Blogger URL, status.
- Recent Pinterest Pins: title, board, Pin URL, destination URL, status.
- Failed jobs: reason, failed step, retry button.
- Quota and token warnings: Gemini rate limit, expired Blogger token, expired Pinterest token.

Project pages:

- Project overview.
- Content settings.
- Gemini settings.
- Blogger connection.
- Pinterest connection.
- Automation order setup.
- Blog editor/draft preview.
- SEO checklist.
- Image and Pin generator.
- Publishing logs.
- Ads readiness checklist.
- Settings.

Key dashboard actions:

- Create project.
- Connect API/account.
- Create automation order.
- Run test generation.
- Publish draft manually.
- Pause automation.
- Retry failed job.
- View Blogger post.
- View Pinterest Pin.

## 10. Admin Dashboard

Admin overview:

- Total users.
- Active users.
- Active projects.
- Active automation orders.
- Jobs completed today.
- Jobs failed today.
- Average job duration.
- Failure rate by external provider.

Monitoring pages:

- Job monitor with filters by status, provider, user, project, date, and failed step.
- Error log explorer with redacted request/response metadata.
- OAuth health page showing expired or refresh-failed connections.
- Gemini quota dashboard showing rate-limit failures by model/project.
- Abuse/compliance queue for suspicious automation patterns.

Admin controls:

- Pause/resume a user project.
- Disable automation for policy-risk accounts.
- Update global prompt templates.
- Update blocked topics and prohibited content categories.
- Trigger manual retry for system-safe jobs.
- Export operational logs for debugging.

Admin security:

- Admin actions must be audit logged.
- Admins must not see plaintext user secrets.
- Admin access must be role-protected.

## 11. AI Blog Generation Flow

Inputs:

- Project niche.
- Target audience.
- Language.
- Tone.
- Topic source.
- Focus keyword or keyword list.
- Content length.
- Blogger labels.
- Excluded topics.
- User-provided content guidelines.

Generation steps:

1. Select topic from queue or generate topic from niche.
2. Generate blog outline with SEO title, H1, H2/H3 headings, FAQ ideas, and keyword targets.
3. Generate full article body.
4. Generate SEO metadata: meta title, meta description, slug, focus keyword, secondary keywords.
5. Generate Blogger labels.
6. Generate image prompt and image alt text.
7. Generate Pinterest title, description, hashtags, and text overlay suggestion.
8. Run validation and normalization.
9. Run SEO score and content safety checks.
10. Save draft package.

Generated output schema:

- `title`
- `slug`
- `meta_description`
- `focus_keyword`
- `secondary_keywords`
- `language`
- `tone`
- `article_html`
- `article_markdown`
- `headings`
- `faq`
- `blogger_labels`
- `image_prompt`
- `image_alt_text`
- `pinterest_title`
- `pinterest_description`
- `pinterest_hashtags`
- `quality_score`
- `seo_score`
- `status`

Guardrails:

- No copied content.
- No fake statistics or fabricated sources.
- No medical, legal, financial, or dangerous advice without disclaimers and careful content rules.
- No prohibited ad-policy content.
- No misleading Pinterest clickbait.
- No instruction to click ads.
- No excessive keyword repetition.

## 12. Blogger Publishing Flow

Preconditions:

- User is authenticated.
- Project has a connected Blogger account.
- Selected Blogger blog ID exists and is accessible.
- Blog post draft exists and passed minimum quality checks.
- OAuth token is valid or refreshable.

Flow:

1. Load publishing job and generated post.
2. Refresh Blogger OAuth token if needed.
3. Convert markdown/structured content to Blogger-safe HTML.
4. Add image block with hosted image URL and alt text if available.
5. Add labels/categories.
6. Call Blogger post creation endpoint for selected blog.
7. Use draft or publish mode according to automation order settings.
8. Store Blogger post ID, URL, status, timestamps, and response metadata.
9. Mark Blogger step as completed.
10. Pass Blogger URL to Pinterest automation step.

Failure cases:

- Missing blog ID.
- Expired or revoked OAuth.
- Blogger permission denied.
- Invalid HTML/content rejected.
- Network timeout.
- Duplicate post detected.

Retry behavior:

- If no Blogger post ID exists, retry post creation.
- If Blogger post ID exists but local status failed, fetch post by ID before creating a new one.
- If duplicate title/slug exists, append a safe suffix only if user setting allows it.

## 13. Pinterest Pin Automation Flow

Preconditions:

- Blogger publishing succeeded.
- Blogger post URL exists.
- Pinterest account is connected.
- Selected Pinterest board ID exists and is accessible.
- Pin image URL exists and is publicly accessible.

Flow:

1. Load completed Blogger post and generated Pinterest assets.
2. Refresh Pinterest OAuth token if needed.
3. Validate selected board.
4. Validate destination link equals the Blogger post URL.
5. Validate image media source URL.
6. Create Pin with title, description, board ID, image media source, and Blogger URL as `link`.
7. Store Pinterest Pin ID, board ID, Pin URL/response metadata, created timestamp, and status.
8. Mark job completed.

Pin content rules:

- Clear, useful title.
- Natural description with focus keyword where appropriate.
- No misleading claims.
- No spammy hashtag stuffing.
- Destination link must match the published Blogger post.
- Image should be vertical, readable, and relevant.

Retry behavior:

- If Pin ID exists, do not create another Pin unless the user chooses "create new Pin".
- If creation failed before receiving Pin ID, retry with same idempotency key if supported by implementation.
- If board is invalid, pause job and request user action.

## 14. Ads/AdSense Readiness Checklist

Purpose:

- Help users avoid publishing low-quality or policy-risk content on ad-enabled blogs.
- This checklist does not guarantee AdSense approval, ad serving, ranking, or revenue.

Checklist items:

- Blog has AdSense or ads already configured by the user.
- Blog contains original, useful, non-scraped content.
- Post does not contain prohibited or restricted content.
- Post does not encourage users to click ads.
- Post has enough helpful body content, not only affiliate links or thin AI text.
- Page has clear navigation.
- Blog has About, Contact, Privacy Policy, and Terms pages where appropriate.
- Blog theme is mobile-friendly.
- Ads do not overlap content, navigation, buttons, or images.
- Ad density is reasonable compared with content.
- Pinterest traffic is not incentivized, misleading, bot-driven, or click-farm traffic.
- Generated images are licensed, AI-generated by the user/app, or otherwise safe to use.
- External claims are either removed, phrased cautiously, or backed by real sources.
- The post includes a clear title, headings, alt text, and useful conclusion.

App behavior:

- Show checklist per project and per post.
- Let users mark site-level items manually.
- Automatically evaluate content-level items where possible.
- Warn before auto-publishing if checklist is incomplete.
- Block publishing only for severe content safety issues or user-configured SEO threshold failures.

## 15. Daily 9 AM Automation Logic

Scheduling requirement:

- The user-facing schedule is daily at 9:00 AM IST.
- Since many hosting cron systems use UTC, 9:00 AM IST should be scheduled as 3:30 AM UTC.
- Cron expression for daily 3:30 AM UTC: `30 3 * * *`.

Cron endpoint:

- `GET /api/cron/daily-post`
- Protected by `CRON_SECRET`.
- Should reject unauthorized requests.

Workflow:

1. Cron fires at 3:30 AM UTC.
2. System calculates current IST date.
3. Fetch active automation orders where schedule is due and not already processed for the date.
4. Create a `publishing_job` for each due order.
5. Lock each job to avoid concurrent execution.
6. Generate topic or select queued topic.
7. Generate blog package using Gemini.
8. Validate and score generated content.
9. Generate or attach image asset.
10. Publish post to Blogger.
11. Read Blogger post URL from response.
12. Create Pinterest Pin on selected board using Blogger URL.
13. Save final status.
14. Release lock and write summary log.

Job statuses:

- `queued`
- `running`
- `generating_content`
- `content_ready`
- `image_ready`
- `publishing_blogger`
- `blogger_published`
- `creating_pinterest_pin`
- `completed`
- `failed`
- `retry_scheduled`
- `skipped`
- `cancelled`

Pseudo-code:

```ts
export async function GET(req: Request) {
  assertCronSecret(req);

  const dueOrders = await getDueAutomationOrders({
    timezone: "Asia/Kolkata",
    localTime: "09:00",
  });

  for (const order of dueOrders) {
    const job = await createOrGetDailyJob(order.id, currentISTDate());
    if (!await acquireJobLock(job.id)) continue;

    try {
      await markStep(job.id, "generating_content");
      const blog = await generateBlogPackage(order);
      await validateBlogPackage(blog);

      await markStep(job.id, "image_ready");
      const image = await createOrResolveImage(blog.imagePrompt, order);

      await markStep(job.id, "publishing_blogger");
      const bloggerPost = await publishToBlogger(order, blog, image);

      await markStep(job.id, "creating_pinterest_pin");
      const pin = await createPinterestPin(order, blog, image, bloggerPost.url);

      await completeJob(job.id, { bloggerPost, pin });
    } catch (error) {
      await failJobWithRetryPlan(job.id, error);
    } finally {
      await releaseJobLock(job.id);
    }
  }

  return Response.json({ ok: true, processed: dueOrders.length });
}
```

## 16. Error Handling

Error categories:

- Authentication errors.
- Authorization/scope errors.
- Expired token errors.
- Missing setup errors.
- AI generation errors.
- Content validation errors.
- Rate-limit/quota errors.
- Blogger publish errors.
- Pinterest board/media/pin errors.
- Network timeout errors.
- Duplicate prevention errors.
- Internal server errors.

User-facing error examples:

- "Gemini quota limit reached. Your next run will retry automatically."
- "Blogger connection expired. Reconnect Blogger to continue publishing."
- "Pinterest board is no longer accessible. Select a new board."
- "Generated content did not pass your SEO threshold. Review the draft."
- "Pin image URL is not publicly accessible. Upload or regenerate the image."

Retry rules:

- Retry transient API/network failures with exponential backoff.
- Do not retry invalid credentials until user reconnects.
- Do not retry content policy failures automatically.
- Do not retry quota failures until the next safe window.
- Do not create duplicate Blogger posts or Pins during retry.

Logging requirements:

- Save provider name.
- Save endpoint/module name.
- Save status code if available.
- Save sanitized error message.
- Save retry count.
- Save next retry time.
- Save job step.
- Save correlation ID.

## 17. Database Entities

Core entities:

- `users`: app user profile and role.
- `projects`: one automation workspace per blog/niche.
- `automation_orders`: daily automation settings and status.
- `publishing_accounts`: connected Gemini, Blogger, and Pinterest account metadata.
- `blogger_blogs`: Blogger blogs accessible to a connected account.
- `pinterest_boards`: Pinterest boards accessible to a connected account.
- `posts`: generated blog posts and Blogger publish metadata.
- `seo_metadata`: SEO title, description, keyword, score, checklist results.
- `blog_images`: image prompt, provider, image URL, alt text, generation status.
- `pinterest_pins`: Pin title, description, board ID, destination URL, Pin ID/URL, status.
- `publishing_jobs`: one automation execution record.
- `publishing_job_steps`: step-level timeline and statuses.
- `ai_generation_logs`: prompt, model, output metadata, token/rate-limit metadata, status.
- `analytics_snapshots`: future traffic/click metrics by post/Pin/date.
- `error_logs`: sanitized errors by job/user/provider.
- `user_settings`: timezone, notifications, default language, quality thresholds.
- `ads_readiness_checklist`: site-level and post-level ad-readiness checks.
- `topic_queue`: user-provided or AI-generated topics awaiting publication.
- `audit_logs`: admin and sensitive user actions.

Important fields:

- `blogger_post_url`
- `blogger_post_id`
- `pinterest_pin_url`
- `pinterest_pin_id`
- `pinterest_board_id`
- `ads_status`
- `schedule_time`
- `timezone`
- `automation_status`
- `retry_count`
- `next_retry_at`
- `last_run_at`
- `locked_at`
- `idempotency_key`

Status enums:

- Project: `draft`, `active`, `paused`, `archived`.
- Order: `active`, `paused`, `disabled`, `needs_setup`.
- Job: `queued`, `running`, `completed`, `failed`, `retry_scheduled`, `skipped`, `cancelled`.
- Post: `draft`, `generated`, `seo_failed`, `ready`, `published`, `failed`.
- Pin: `draft`, `ready`, `created`, `failed`.
- Checklist: `not_started`, `in_progress`, `passed`, `needs_review`, `failed`.

## 18. API Modules

Authentication:

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/session`

Projects:

- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/:id`
- `PATCH /api/projects/:id`
- `DELETE /api/projects/:id`

Gemini:

- `POST /api/integrations/gemini/validate-key`
- `PATCH /api/integrations/gemini/settings`
- `POST /api/ai/generate-blog`
- `POST /api/ai/seo-score`
- `POST /api/ai/generate-pin-assets`

Blogger:

- `GET /api/integrations/blogger/oauth/start`
- `GET /api/integrations/blogger/oauth/callback`
- `GET /api/integrations/blogger/blogs`
- `POST /api/blogger/publish`
- `POST /api/blogger/refresh`

Pinterest:

- `GET /api/integrations/pinterest/oauth/start`
- `GET /api/integrations/pinterest/oauth/callback`
- `GET /api/integrations/pinterest/boards`
- `POST /api/pinterest/create-pin`
- `POST /api/pinterest/refresh`

Automation:

- `GET /api/cron/daily-post`
- `POST /api/automation-orders`
- `PATCH /api/automation-orders/:id`
- `POST /api/jobs/:id/retry`
- `POST /api/jobs/:id/cancel`
- `GET /api/jobs`
- `GET /api/jobs/:id`

Dashboard:

- `GET /api/dashboard/stats`
- `GET /api/dashboard/recent-posts`
- `GET /api/dashboard/recent-pins`
- `GET /api/dashboard/setup-status`

Ads readiness:

- `GET /api/ads-checklist/:projectId`
- `PATCH /api/ads-checklist/:projectId`
- `POST /api/ads-checklist/:projectId/evaluate-post`

Admin:

- `GET /api/admin/stats`
- `GET /api/admin/jobs`
- `GET /api/admin/errors`
- `PATCH /api/admin/projects/:id/pause`
- `PATCH /api/admin/prompt-templates/:id`

## 19. MVP Scope

Included in MVP:

- User authentication.
- Project creation.
- Gemini API key setup and validation.
- Blogger OAuth connection.
- Blogger blog selection.
- Pinterest OAuth connection.
- Pinterest board selection.
- Daily automation order.
- 9:00 AM IST cron workflow.
- AI blog generation.
- SEO metadata generation.
- Basic SEO score/checklist.
- Image prompt generation.
- Support for generated image URL or user-provided image URL.
- Blogger post publishing.
- Pinterest Pin creation with Blogger URL as destination link.
- Ads readiness checklist.
- Publishing job logs.
- Retry failed jobs.
- User dashboard.
- Basic admin dashboard.

Excluded from MVP:

- Guaranteed traffic/revenue optimization.
- Deep Pinterest analytics ingestion.
- AdSense earnings reporting.
- Multi-language prompt library marketplace.
- Team collaboration.
- Agency client portals.
- Full queue worker infrastructure unless serverless limits require it.
- Advanced image editor.
- Bulk pin variations.
- Auto internal-link building.
- WordPress or other blog platforms.

MVP quality bar:

- One user can configure one complete project and get at least one successful Blogger post plus one Pinterest Pin from a daily or manual test run.
- Every external API step must have visible status and logs.
- No plaintext secrets in logs or UI.
- No duplicate post/Pin creation on safe retries.

## 20. Future Scope

Content:

- Topic research from Google Trends or Pinterest trends.
- Competitor outline analysis.
- Internal link recommendations.
- Content calendar.
- Multiple post templates per niche.
- Human approval workflow before publishing.

Pinterest:

- Multiple Pin variations per post.
- Board rotation rules.
- Pin scheduling windows.
- Pinterest analytics import.
- A/B testing for Pin titles/images.
- Bulk board mapping by niche.

Blogger and SEO:

- Auto-update old posts.
- Sitemap checks.
- Broken link checks.
- Search Console integration.
- Auto internal linking.
- Schema markup suggestions.

Monetization readiness:

- Ad placement diagnostics.
- Ad density warnings.
- AdSense policy-risk scanner.
- Revenue analytics if user connects supported reporting APIs.

Platform:

- Team accounts.
- Agency workspace.
- Billing/subscriptions.
- Usage-based limits.
- Queue workers.
- Webhook/event system.
- Public API.
- Browser extension for topic capture.

AI:

- Multiple AI provider support.
- Prompt template versioning.
- Brand voice training.
- Content originality checker integration.
- AI image generation provider selection.

## 21. Acceptance Criteria

Account and setup:

- Given a new user signs up, when they open the dashboard, then they see a setup checklist.
- Given a user saves a Gemini API key, when validation succeeds, then Gemini status becomes connected.
- Given Blogger OAuth succeeds, when blogs are fetched, then the user can select one Blogger blog.
- Given Pinterest OAuth succeeds, when boards are fetched, then the user can select one board.

Automation:

- Given a project has Gemini, Blogger, Pinterest, and board configured, when the automation order is active, then it is eligible for daily 9:00 AM IST execution.
- Given the cron endpoint runs at 3:30 AM UTC, when active orders are due, then publishing jobs are created.
- Given a job already exists for the project and IST date, when cron runs again, then the system must not create a duplicate job.

AI generation:

- Given a job starts, when Gemini generation succeeds, then a structured blog package is saved.
- Given generated content fails minimum SEO threshold, when auto-publish is enabled, then the job stops before Blogger publishing and asks for review.
- Given generation fails due to quota, then the job is marked retryable or skipped with a quota-specific error.

Blogger:

- Given a valid generated blog package, when Blogger publishing succeeds, then the system stores Blogger post ID and URL.
- Given Blogger publishing fails before post ID is returned, then retry can attempt publish again.
- Given Blogger post ID already exists, then retry must fetch/update status instead of creating a duplicate post.

Pinterest:

- Given Blogger publish succeeded, when Pinterest Pin creation runs, then the Pin link must equal the Blogger post URL.
- Given Pinterest Pin creation succeeds, then the system stores Pin ID, board ID, destination URL, and status.
- Given Pinterest board is missing or unauthorized, then the job fails with a board-specific action message.

Logs:

- Given any job runs, then every major step creates a timestamped log entry.
- Given a job fails, then the dashboard shows failed step, reason, retry eligibility, and next action.
- Given an admin views error logs, then sensitive credentials are redacted.

Ads readiness:

- Given a project is new, then ads readiness starts as incomplete.
- Given checklist items are completed and content passes automated checks, then status becomes passed or needs review.
- Given severe prohibited content is detected, then auto-publish is blocked.

Security:

- Given a saved API key or OAuth token, then the UI never displays the plaintext secret.
- Given a user requests another user's project data, then the request is denied.
- Given cron endpoint is called without a valid secret, then it returns unauthorized.

## External Platform Notes

- Gemini API rate limits depend on project usage tier and model. The app must fetch or surface provider errors instead of assuming stable free-tier capacity.
- Blogger post creation requires OAuth authorization and uses a blog ID to create posts.
- Pinterest Pin creation supports title, description, board ID, media source, and link fields; the link should be the Blogger post URL.
- Vercel Cron uses UTC, so 9:00 AM IST maps to 3:30 AM UTC.
- AdSense readiness checks are advisory and must not claim guaranteed approval, ad serving, earnings, or traffic.

## References

- Gemini API rate limits: https://ai.google.dev/gemini-api/docs/rate-limits
- Gemini API models: https://ai.google.dev/gemini-api/docs/models
- Blogger API authorization and usage: https://developers.google.com/blogger/docs/3.0/using
- Blogger Posts insert: https://developers.google.com/blogger/docs/3.0/reference/posts/insert
- Pinterest create boards and Pins: https://developers.pinterest.com/docs/work-with-organic-content-and-users/create-boards-and-pins/
- Vercel Cron Jobs: https://vercel.com/docs/cron-jobs
- AdSense Program policies: https://support.google.com/adsense/answer/48182
- AdSense page readiness guidance: https://support.google.com/adsense/answer/7299563

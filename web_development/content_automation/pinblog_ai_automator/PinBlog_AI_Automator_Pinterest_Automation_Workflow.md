# Pinterest Automation Workflow: PinBlog AI Automator

## Document Metadata

- Product: PinBlog AI Automator
- Role: Pinterest marketing expert and automation architect
- Goal: bring Pinterest traffic to published Blogger blog posts
- Core rule: every Pinterest Pin must use the published Blogger post URL as the destination link
- Stack: Next.js API Routes, Supabase PostgreSQL, Prisma, Gemini API, Blogger API, Pinterest API, Vercel Cron

## Non-Negotiable Destination Link Rule

The Pinterest Pin destination link must always be the Blogger post URL returned after Blogger publishing.

Implementation rule:

```text
pinterest_pins.destination_url === posts.blogger_post_url
```

Do not create a Pinterest Pin when:

- `posts.blogger_post_url` is missing.
- Blogger publishing failed.
- The post is still draft-only and no public URL exists.
- The generated destination link differs from the stored Blogger post URL.
- The selected Pinterest board is missing or invalid.
- The Pinterest image URL is not public HTTPS.

## 1. Pinterest Board Strategy

## Board Strategy Goals

- Match each Pin to the most relevant selected board.
- Keep Pin content consistent with the board topic.
- Avoid spamming irrelevant boards.
- Build predictable Pinterest traffic paths from Pin to Blogger post.

## MVP Board Strategy

MVP uses one selected Pinterest board per automation order.

Board selection data:

- `pinterest_board_id`
- Board name
- Board URL
- Board privacy/type if available
- Connected Pinterest account
- Project niche
- Last synced timestamp

Board selection rules:

- User must connect Pinterest before board selection.
- User must select a board before automation can create Pins.
- Board must be accessible with the connected Pinterest account.
- Board ID, not board name, is used for API calls.
- If board sync fails or selected board disappears, pause Pin creation and request user action.

## Board Relevance Score

Use a lightweight score to warn users when a board does not fit the project.

Suggested scoring:

```text
board_relevance_score =
  board_name_niche_match * 0.40
  + board_description_keyword_match * 0.20
  + project_keyword_match * 0.20
  + historical_pin_topic_match * 0.20
```

Status:

- `80-100`: strong match
- `60-79`: acceptable match
- `40-59`: needs review
- `0-39`: not recommended

Example:

```json
{
  "boardName": "Home Decor Ideas",
  "projectNiche": "Small apartment decor",
  "relevanceScore": 86,
  "status": "strong_match"
}
```

## Future Board Strategy

Future versions can support:

- Multiple boards per project.
- Board rotation by topic category.
- Board sections if supported by the API and user account.
- Seasonal board strategy.
- Manual board approval before posting.
- A/B testing of Pin creatives across boards.

## Board Strategy Rules

Good board fit:

- Board name matches the blog niche.
- Board audience matches the blog audience.
- Board contains content similar to the generated blog topic.
- Pin image and title match the board's visible theme.

Bad board fit:

- Generic board with unrelated content.
- Board created only to dump automated Pins.
- Board topic does not match the Blogger post.
- Same post pinned repeatedly to many boards in a short time.

## 2. Pin Generation Workflow

## Preconditions

Required before Pin creation:

- Blogger post published successfully.
- `posts.blogger_post_url` exists.
- Pinterest account connected.
- Pinterest board selected.
- `pinterest_board_id` exists.
- Pin image exists and is public HTTPS.
- Pin title and description pass quality checks.
- No existing successful Pin for the same job unless user intentionally creates a new variant.

## Workflow Steps

```text
1. Load completed Blogger post
2. Validate Blogger post URL
3. Load selected Pinterest board
4. Generate Pin title
5. Generate Pin description
6. Generate hashtags
7. Generate text overlay
8. Generate vertical Pinterest image prompt
9. Generate or resolve Pinterest image URL
10. Validate image URL is public HTTPS
11. Validate anti-spam rules
12. Create Pin on Pinterest
13. Attach Blogger post URL as Pin destination link
14. Save Pinterest Pin ID and URL
15. Mark job completed or failed
```

## Sequence Diagram

```text
Publishing Job
  -> Blogger service publishes post
  -> Blogger returns post.url
  -> Save posts.blogger_post_url
  -> Pinterest service loads board
  -> Gemini generates Pin assets
  -> Image provider creates vertical image
  -> Save blog_images.pinterest_image_url
  -> Link guard validates destination_url = blogger_post_url
  -> Pinterest API creates Pin
  -> Save pinterest_pin_id and pinterest_pin_url
```

## Pin Asset JSON

```json
{
  "postId": "post_001",
  "bloggerPostUrl": "https://example.blogspot.com/2026/05/small-apartment-decor.html",
  "pinterestBoardId": "987654321",
  "pinTitle": "10 Small Apartment Decor Ideas on a Budget",
  "pinDescription": "Save these beginner-friendly small apartment decor ideas for a stylish room refresh without expensive renovations.",
  "hashtags": ["#SmallApartment", "#HomeDecor", "#BudgetDecor"],
  "textOverlay": "Small Apartment Decor Ideas",
  "pinterestImagePrompt": "Create a vertical 1000x1500 Pinterest image...",
  "pinterestImageUrl": "https://cdn.example.com/pins/post_001.jpg",
  "destinationUrl": "https://example.blogspot.com/2026/05/small-apartment-decor.html"
}
```

## Gemini Prompt For Pin Assets

```text
You are a Pinterest marketing expert for PinBlog AI Automator.

Create Pinterest Pin assets for a published Blogger post.

Rules:
- Return JSON only.
- The destination_url must be exactly the Blogger post URL.
- Do not create misleading claims.
- Do not use clickbait.
- Do not encourage users to click ads.
- Do not use excessive hashtags.
- Match the selected Pinterest board.
- Create one vertical image prompt suitable for a 1000x1500 Pin.

Input:
- Blog title: {{blog_title}}
- Blog topic: {{blog_topic}}
- Blogger post URL: {{blogger_post_url}}
- Niche: {{niche}}
- Target audience: {{target_audience}}
- Focus keyword: {{focus_keyword}}
- Related keywords: {{related_keywords}}
- Pinterest board: {{pinterest_board_name}}
- Language: {{language}}
- Tone: {{tone}}

Return JSON:
{
  "pin_title": "string",
  "pin_description": "string",
  "hashtags": ["string"],
  "text_overlay": "string",
  "pinterest_image_prompt": "string",
  "image_alt_text": "string",
  "destination_url": "{{blogger_post_url}}",
  "board_fit_notes": "string",
  "spam_risk": "low | medium | high",
  "blocked": false,
  "blocking_reason": null
}
```

## 3. Pin Title Rules

Purpose:

- Make the Pin understandable in search, home feed, and board views.

Rules:

- Keep title clear, useful, and directly related to the Blogger post.
- Use the focus keyword naturally where it fits.
- Avoid fake urgency unless the content genuinely supports it.
- Avoid all caps.
- Avoid repeated punctuation.
- Avoid misleading outcomes such as guaranteed income, guaranteed traffic, or guaranteed results.
- Keep title within Pinterest/API field limits. Product recommendation: 40 to 90 characters, hard limit configurable by current API validation.

Good examples:

- `10 Small Apartment Decor Ideas on a Budget`
- `Beginner Guide to Starting a Balcony Herb Garden`
- `Easy Meal Prep Ideas for Busy Students`

Bad examples:

- `You Won't Believe This Secret Trick!!!`
- `Guaranteed Traffic With This One Pin`
- `Click This Now To Make Money`

Validation:

- Required.
- Max length configurable, default 100 characters.
- Must not contain ad-click language.
- Must not be unrelated to post title/topic.

## 4. Pin Description Rules

Purpose:

- Help Pinterest understand the Pin and encourage qualified users to read the blog post.

Rules:

- Summarize what the user will learn.
- Mention the main benefit or use case.
- Include focus keyword or related keyword naturally.
- Include a soft CTA such as `read the full guide`, `save this idea`, or `explore the tips`.
- Do not overpromise.
- Do not use irrelevant hashtags.
- Do not include raw tracking spam or repeated keywords.
- Default target length: 150 to 350 characters, hard limit configurable by current API validation.

Good example:

```text
Save these small apartment decor ideas for a simple, budget-friendly room refresh. This beginner guide shares practical tips for renters and small spaces.
```

Bad example:

```text
Small apartment decor small apartment decor small apartment decor. Click now. Best ever. #decor #decor #decor #viral #money
```

Validation:

- Required.
- Max length configurable, default 500 characters.
- Must not contain ad-click language.
- Must not be keyword-stuffed.
- Must match Blogger post content.

## 5. Hashtag Rules

Purpose:

- Add lightweight discoverability without making the Pin look spammy.

Rules:

- Use 3 to 6 hashtags.
- Use niche-relevant hashtags.
- Prefer readable hashtags.
- Avoid banned, adult, hateful, deceptive, or unrelated hashtags.
- Avoid repeating the same root word too many times.
- Do not use trending hashtags that do not match the post.

Examples:

```json
["#SmallApartment", "#HomeDecor", "#BudgetDecor", "#ApartmentLiving"]
```

Validation:

- Optional but recommended.
- Max 6 hashtags for MVP.
- Each hashtag should start with `#`.
- Each hashtag should be 2 to 40 characters.
- No spaces inside a hashtag.

## 6. Image Prompt Rules

Purpose:

- Generate a vertical image that fits Pinterest and accurately represents the Blogger post.

Pinterest image defaults:

- Aspect ratio: 2:3
- Recommended size: 1000x1500
- Format: JPG or PNG
- Public HTTPS URL required for API image URL media source.

Image prompt must include:

- Vertical composition.
- Main visual subject.
- Niche-specific context.
- Clean readable area for text overlay.
- Lighting/style.
- No clutter.
- No misleading before/after implication unless post is actually about before/after.

Image prompt must not include:

- Copyrighted characters.
- Celebrity likenesses.
- Brand logos.
- Fake screenshots.
- Misleading medical, financial, legal, or income claims.
- Text that is too small to read.

Prompt template:

```text
Create a vertical 1000x1500 Pinterest image for a blog post titled "{{blog_title}}".
Topic: {{blog_topic}}.
Audience: {{target_audience}}.
Visual style: clean editorial, bright, high contrast, easy to read on mobile.
Composition: leave clear space in the upper third for short text overlay.
Overlay text: "{{text_overlay}}".
Avoid logos, copyrighted characters, fake screenshots, misleading claims, clutter, and tiny text.
```

Image validation:

- URL is HTTPS.
- URL is publicly accessible.
- Width/height available if image provider returns dimensions.
- Prefer 2:3 aspect ratio.
- File is under provider/API size limit.
- Content matches blog topic.

## 7. Daily Pin Schedule

## MVP Schedule

Default daily flow:

```text
09:00 IST - Cron starts daily automation
09:00-09:05 IST - Generate blog package
09:05-09:10 IST - Generate image and publish Blogger post
09:10-09:15 IST - Get Blogger post URL
09:15-09:20 IST - Create Pinterest Pin with Blogger URL
09:20 IST - Save logs and final status
```

Technical note:

- Vercel Cron runs at `03:30 UTC` for 9:00 AM IST.
- Pinterest Pin creation must wait until Blogger returns `blogger_post_url`.

## Conservative Scheduling Rules

- MVP creates one Pin per published Blogger post.
- If Blogger publishing fails, skip Pinterest step.
- If Pinterest creation fails, keep Blogger post published and mark job retryable from Pinterest step.
- Add a small randomized delay in future versions to avoid robotic timing patterns.
- Do not create duplicate Pins for the same post/job during retry.

## Future Multi-Pin Schedule

Future version can support multiple Pin creatives:

- Day 0: main Pin after publish.
- Day 3: alternate title/image.
- Day 7: checklist or how-to angle.
- Day 14: FAQ angle.
- Day 30: seasonal or evergreen refresh.

Each future Pin must still use the Blogger post URL as destination link.

## 8. Anti-Spam Rules

## Product-Level Anti-Spam Guardrails

- One automatic Pin per Blogger post in MVP.
- No repeated Pin creation for the same job after success.
- No mass posting to many boards.
- No irrelevant board posting.
- No misleading title, image, or description.
- No hidden redirects.
- No link shorteners for destination URL.
- Destination URL must be the Blogger post URL.
- No ad-click encouragement.
- No scraped or duplicated content.
- No repeated exact same title/description across multiple Pins.
- No excessive hashtags.
- No API retry loops that create duplicate Pins.

## Automated Spam Risk Score

Score from 0 to 100:

```text
spam_risk_score =
  duplicate_copy_risk * 0.20
  + duplicate_image_risk * 0.15
  + board_mismatch_risk * 0.20
  + keyword_stuffing_risk * 0.15
  + misleading_claim_risk * 0.20
  + repeated_link_frequency_risk * 0.10
```

Risk status:

- `0-29`: low
- `30-59`: medium, needs review
- `60-100`: blocked

Hard blockers:

- Destination URL is not the Blogger post URL.
- Same job already has a created Pin.
- Pin uses unrelated board.
- Pin title or image is misleading.
- Pin text asks users to click ads.
- Pin image URL is not public.

## 9. Database Fields

Primary table: `pinterest_pins`

Required fields:

```sql
pinterest_pins.id
pinterest_pins.user_id
pinterest_pins.project_id
pinterest_pins.post_id
pinterest_pins.publishing_job_id
pinterest_pins.pinterest_account_id
pinterest_pins.pinterest_board_row_id
pinterest_pins.pinterest_board_id
pinterest_pins.pinterest_pin_id
pinterest_pins.pinterest_pin_url
pinterest_pins.title
pinterest_pins.description
pinterest_pins.hashtags
pinterest_pins.destination_url
pinterest_pins.blog_image_url
pinterest_pins.pinterest_image_url
pinterest_pins.media_source
pinterest_pins.status
pinterest_pins.published_at
pinterest_pins.created_at
pinterest_pins.updated_at
```

Important service-level invariant:

```text
pinterest_pins.destination_url must equal posts.blogger_post_url
```

Related tables:

- `posts`: source blog post, Blogger post ID, Blogger post URL.
- `blog_images`: image prompt, blog image URL, Pinterest image URL.
- `pinterest_boards`: cached boards and selected board metadata.
- `publishing_accounts`: encrypted Pinterest OAuth tokens.
- `publishing_jobs`: job status and retry state.
- `ai_generation_logs`: Pin content generation logs.
- `error_logs`: Pinterest/API/image errors.
- `analytics_snapshots`: future Pin impressions/clicks/saves.

Recommended indexes:

```sql
create index idx_pinterest_pins_post_status on public.pinterest_pins (post_id, status);
create index idx_pinterest_pins_user_created on public.pinterest_pins (user_id, created_at desc);
create index idx_pinterest_pins_board_id on public.pinterest_pins (pinterest_board_id);
create unique index idx_pinterest_pins_external_unique
  on public.pinterest_pins (pinterest_pin_id)
  where pinterest_pin_id is not null;
```

Recommended additional fields for future:

```sql
spam_risk_score integer check (spam_risk_score between 0 and 100)
board_relevance_score integer check (board_relevance_score between 0 and 100)
variant_number integer default 1
pin_asset_version text
last_reconciled_at timestamptz
```

## 10. API Routes

## Pinterest OAuth Start

- Endpoint: `/api/integrations/pinterest/oauth/start`
- Method: `GET`
- Auth: user
- Purpose: start Pinterest OAuth connection.
- Required scopes: `boards:read`, `pins:read`, `pins:write`

Response:

```json
{
  "ok": true,
  "data": {
    "redirectUrl": "https://www.pinterest.com/oauth/..."
  }
}
```

## Pinterest OAuth Callback

- Endpoint: `/api/integrations/pinterest/oauth/callback`
- Method: `GET`
- Auth: signed OAuth state
- Purpose: exchange code for tokens and store encrypted credentials.

Response:

```json
{
  "ok": true,
  "data": {
    "provider": "pinterest",
    "connectionStatus": "connected"
  }
}
```

## List Pinterest Boards

- Endpoint: `/api/integrations/pinterest/boards`
- Method: `GET`
- Auth: user
- Purpose: fetch and cache boards for account.

Query:

```text
?accountId=acct_pinterest_001
```

Response:

```json
{
  "ok": true,
  "data": {
    "boards": [
      {
        "id": "board_row_001",
        "pinterestBoardId": "987654321",
        "name": "Home Decor Ideas",
        "url": "https://www.pinterest.com/user/home-decor-ideas",
        "isSelected": true
      }
    ]
  }
}
```

## Select Pinterest Board

- Endpoint: `/api/integrations/pinterest/boards/select`
- Method: `POST`
- Auth: user
- Purpose: select board for project/automation order.

Request:

```json
{
  "projectId": "proj_001",
  "pinterestBoardRowId": "board_row_001"
}
```

Response:

```json
{
  "ok": true,
  "data": {
    "selectedBoard": {
      "pinterestBoardId": "987654321",
      "name": "Home Decor Ideas",
      "relevanceScore": 86
    }
  }
}
```

## Generate Pinterest Assets

- Endpoint: `/api/pinterest/pins/generate-assets`
- Method: `POST`
- Auth: user
- Purpose: generate Pin title, description, hashtags, overlay, and image prompt.

Request:

```json
{
  "postId": "post_001",
  "pinterestBoardId": "987654321"
}
```

Response:

```json
{
  "ok": true,
  "data": {
    "assets": {
      "pinTitle": "10 Small Apartment Decor Ideas on a Budget",
      "pinDescription": "Save these beginner-friendly decor ideas...",
      "hashtags": ["#SmallApartment", "#HomeDecor", "#BudgetDecor"],
      "textOverlay": "Small Apartment Decor Ideas",
      "pinterestImagePrompt": "Create a vertical 1000x1500 Pinterest image...",
      "destinationUrl": "https://example.blogspot.com/2026/05/small-apartment-decor.html"
    }
  }
}
```

Validation:

- `destinationUrl` must equal `posts.blogger_post_url`.

## Create Pinterest Pin

- Endpoint: `/api/pinterest/pins/create`
- Method: `POST`
- Auth: user
- Purpose: create Pin on selected board and save Pinterest response.

Request:

```json
{
  "postId": "post_001",
  "pinterestAccountId": "acct_pinterest_001",
  "pinterestBoardId": "987654321",
  "title": "10 Small Apartment Decor Ideas on a Budget",
  "description": "Save these beginner-friendly small apartment decor ideas for your next room refresh.",
  "hashtags": ["#SmallApartment", "#HomeDecor", "#BudgetDecor"],
  "pinterestImageUrl": "https://cdn.example.com/pins/post_001.jpg"
}
```

Pinterest API body:

```json
{
  "board_id": "987654321",
  "title": "10 Small Apartment Decor Ideas on a Budget",
  "description": "Save these beginner-friendly small apartment decor ideas for your next room refresh. #SmallApartment #HomeDecor #BudgetDecor",
  "link": "https://example.blogspot.com/2026/05/small-apartment-decor.html",
  "media_source": {
    "source_type": "image_url",
    "url": "https://cdn.example.com/pins/post_001.jpg"
  }
}
```

Response:

```json
{
  "ok": true,
  "data": {
    "pin": {
      "id": "pin_row_001",
      "pinterestPinId": "111222333",
      "pinterestPinUrl": "https://www.pinterest.com/pin/111222333/",
      "pinterestBoardId": "987654321",
      "destinationUrl": "https://example.blogspot.com/2026/05/small-apartment-decor.html",
      "status": "created"
    }
  }
}
```

Validation:

- Post belongs to user.
- Post has `blogger_post_url`.
- Destination link equals Blogger URL.
- Board belongs to connected account.
- Image URL is public HTTPS.
- No existing created Pin for the same job/post unless creating an approved variant.

## List Pinterest Pins

- Endpoint: `/api/pinterest/pins`
- Method: `GET`
- Auth: user
- Purpose: show Pin manager list.

Query:

```text
?projectId=proj_001&status=created&page=1&pageSize=20
```

Response:

```json
{
  "ok": true,
  "data": {
    "items": [
      {
        "id": "pin_row_001",
        "title": "10 Small Apartment Decor Ideas on a Budget",
        "status": "created",
        "pinterestPinUrl": "https://www.pinterest.com/pin/111222333/",
        "destinationUrl": "https://example.blogspot.com/2026/05/small-apartment-decor.html",
        "createdAt": "2026-05-26T03:40:00.000Z"
      }
    ]
  }
}
```

## 11. Error Handling

## Error Categories

Setup errors:

- Pinterest account not connected.
- Selected board missing.
- Selected board no longer accessible.
- Missing required scopes.

Content errors:

- Blogger URL missing.
- Destination URL mismatch.
- Pin title missing.
- Pin description missing.
- Image prompt missing.
- Image URL not public.
- Spam risk too high.

Provider errors:

- Pinterest token expired.
- Pinterest permission denied.
- Pinterest API rate limit.
- Pinterest API validation error.
- Pinterest service unavailable.

Internal errors:

- Database save failed.
- Job lock failed.
- Duplicate Pin detected.
- AI generation failed.

## Error Response Format

```json
{
  "ok": false,
  "error": {
    "code": "DESTINATION_URL_MISMATCH",
    "message": "Pinterest destination URL must match the published Blogger post URL.",
    "retryable": false,
    "correlationId": "req_pin_001"
  }
}
```

## Error Mapping

| Error code | Meaning | Retryable | User action |
| --- | --- | --- | --- |
| `BLOGGER_URL_MISSING` | Post has no public Blogger URL | false | Publish Blogger post first |
| `DESTINATION_URL_MISMATCH` | Pin link differs from Blogger URL | false | Regenerate assets |
| `PINTEREST_NOT_CONNECTED` | Pinterest account missing | false | Connect Pinterest |
| `PINTEREST_TOKEN_EXPIRED` | OAuth refresh failed | false | Reconnect Pinterest |
| `PINTEREST_BOARD_INVALID` | Board missing/inaccessible | false | Select board again |
| `IMAGE_URL_NOT_PUBLIC` | Pinterest cannot fetch image | false | Upload/regenerate image |
| `PINTEREST_RATE_LIMITED` | Provider rate limit | true | Retry later |
| `PINTEREST_API_UNAVAILABLE` | Temporary provider failure | true | Retry with backoff |
| `DUPLICATE_PIN_DETECTED` | Pin already created for job | false | Open existing Pin |
| `SPAM_RISK_BLOCKED` | Spam risk too high | false | Human review required |

## 12. Retry Logic

## Retryable Conditions

Retry automatically:

- Network timeout.
- Pinterest `5xx`.
- Pinterest rate limit with retry window.
- Temporary image hosting failure after image URL becomes available.
- Database finalization failure after checking provider state.

Do not retry automatically:

- Missing Blogger post URL.
- Destination URL mismatch.
- Missing selected board.
- Revoked OAuth token.
- Image URL not public.
- Spam-risk block.
- Duplicate Pin already created.

## Retry Policy

Default:

```text
Attempt 1: immediate job step execution
Attempt 2: 5 minutes later
Attempt 3: 30 minutes later
Attempt 4: manual retry only
```

Rate limit:

- Use provider retry hints if available.
- Otherwise schedule next retry for later window.

## Idempotency Rules

Before creating a Pin:

1. Check `pinterest_pins` for existing `publishing_job_id`.
2. Check for existing `pinterest_pin_id`.
3. If found, do not create a new Pin.
4. If local save failed after provider success, reconcile by fetching Pin if possible or storing provider response from job metadata.

Resume logic:

- If Pin assets generated but Pin not created, resume at create Pin step.
- If Pin created but DB finalization failed, save existing Pin metadata.
- If Blogger URL changed, require human review before retry.

## 13. Frontend Pin Manager UI

Route:

- `/projects/[projectId]/pins`

Purpose:

- Manage generated Pinterest assets, created Pins, board selection, errors, and retries.

Layout:

- Header: project, selected board, connection status.
- KPI row: Pins created, failed Pins, click data when available, current board.
- Left/main: Pin list table or cards.
- Right/detail panel: selected Pin preview and actions.
- Filters: status, board, date range, post, failed reason.

Components:

- `PinterestConnectionStatus`
- `SelectedBoardCard`
- `PinManagerTable`
- `PinPreview`
- `PinAssetEditor`
- `BoardSelectorDialog`
- `DestinationLinkGuard`
- `RetryPinDialog`
- `SpamRiskBadge`
- `PinterestImagePreview`

Pin table columns:

- Pin title
- Blog post title
- Board
- Status
- Destination URL
- Pinterest Pin URL
- Created at
- Actions

Actions:

- Generate Pin assets
- Edit title/description
- Regenerate image prompt
- Validate destination link
- Create Pin
- Retry failed Pin
- Open Blogger post
- Open Pinterest Pin
- Copy destination URL

Empty states:

- No Pins yet: `Create your first Pin after publishing a Blogger post.`
- No board selected: `Select a Pinterest board to enable Pin creation.`
- No Blogger URL: `Publish the blog post before creating a Pin.`

Loading states:

- Pin list skeleton.
- Board selector loading.
- Image preview skeleton.
- Create Pin progress stepper.

Error states:

- Pinterest connection expired.
- Board unavailable.
- Image URL not public.
- Destination URL mismatch.
- Pin creation failed.

Mobile design:

- Pin table becomes cards.
- Preview opens in full-screen sheet.
- Create/retry action becomes sticky bottom button.
- Filters move to drawer.

## 14. 30-Day Pinterest Content Calendar

This calendar assumes one blog post and one Pin per day in MVP. Each Pin links to that day's Blogger post URL.

| Day | Blog/Pin Theme | Board Strategy | Pin Title Angle | Text Overlay | Image Prompt Direction | CTA |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Beginner guide | Main niche board | Beginner-friendly guide | Start Here | Clean vertical guide-style image | Read the full guide |
| 2 | Checklist | Main niche board | Quick checklist | Simple Checklist | Checklist-inspired layout with clear whitespace | Save this checklist |
| 3 | Mistakes to avoid | Main niche board | Common mistakes | Avoid These Mistakes | Split layout showing wrong vs right concept without misleading claims | Learn what to avoid |
| 4 | Budget tips | Budget/ideas board | Budget-friendly ideas | Budget Tips | Bright practical setup with affordable items | Save these ideas |
| 5 | Step-by-step tutorial | Main niche board | Easy steps | Step-by-Step | Process-style vertical image with numbered visual feel | Follow the steps |
| 6 | Tools/resources | Resource board | Useful tools | Helpful Tools | Flat lay or organized resource visual | See the tools |
| 7 | FAQ post | Main niche board | Questions answered | FAQs Answered | Clean Q&A-inspired image with bold text area | Get answers |
| 8 | Small-space solution | Specific subtopic board | Small-space ideas | Small Space Ideas | Compact room or workspace with clear focal point | Explore the tips |
| 9 | Comparison post | Main niche board | Option A vs B | Compare Ideas | Side-by-side composition with neutral labels | Compare before choosing |
| 10 | Seasonal angle | Seasonal board if relevant | Seasonal tips | Seasonal Ideas | Seasonal but not overly decorative image | Save for later |
| 11 | Problem-solution | Main niche board | Solve a common problem | Easy Fixes | Visual showing organized solution, no exaggerated claims | Read the fixes |
| 12 | Beginner mistakes | Main niche board | What beginners miss | Beginner Tips | Calm educational graphic/photo style | Learn the basics |
| 13 | Quick wins | Main niche board | Quick improvements | Quick Wins | Simple high-contrast image with one focal point | Try these ideas |
| 14 | Deep guide | Main niche board | Complete guide | Complete Guide | Editorial guide cover image | Read the complete guide |
| 15 | Listicle | Main niche board | Numbered ideas | 10 Ideas | Vertical list-style visual with readable overlay | Save the list |
| 16 | How-to | Tutorial board | How to do it | How To | Step visual or styled setup | Learn how |
| 17 | Myths | Main niche board | Myths explained | Myths vs Facts | Clean educational visual with balanced layout | Read the facts |
| 18 | Planning guide | Planning board | Plan before starting | Planning Tips | Desk/planner-style image with topic-relevant visual | Plan your next step |
| 19 | Product-neutral ideas | Main niche board | Ideas without overspending | Smart Ideas | Practical scene without brand logos | Explore the ideas |
| 20 | Maintenance/care | Main niche board | Keep it working | Keep It Simple | Calm organized image with clear subject | Save these tips |
| 21 | Roundup | Main niche board | Best ideas roundup | Best Ideas | Collage-like but uncluttered vertical image | Read the roundup |
| 22 | Beginner roadmap | Main niche board | Start-to-finish path | Simple Roadmap | Roadmap-style visual with clear top text area | Start here |
| 23 | Time-saving tips | Main niche board | Save time | Time-Saving Tips | Clean visual suggesting efficiency | Save for later |
| 24 | Low-effort ideas | Main niche board | Easy changes | Easy Ideas | Minimal, approachable visual | Try these easy ideas |
| 25 | Common questions | Main niche board | Answers for beginners | Your Questions | Q&A styled Pin | Read the answers |
| 26 | Do/don't post | Main niche board | Do this, not that | Do and Don't | Balanced split composition, no shaming language | See the tips |
| 27 | Expert-style guide | Main niche board | Pro-looking tips | Pro-Looking Tips | Polished editorial visual, no fake expert claim | Learn the tips |
| 28 | Resource list | Resource board | Useful resources | Resource List | Organized resource/flat-lay image | Save this resource |
| 29 | Refresh/cleanup | Main niche board | Refresh ideas | Fresh Ideas | Bright refreshed scene or clean layout | Get inspired |
| 30 | Evergreen pillar | Main niche board | Essential guide | Essential Guide | Strong vertical evergreen cover image | Read the full post |

## Calendar Automation Rules

- Each day uses the newly published Blogger post URL.
- If no Blogger post is published, no Pin is created.
- If a board is not selected, job fails with `PINTEREST_BOARD_INVALID`.
- If Pinterest rejects a Pin, save error and retry only when safe.
- Keep title, description, and image prompt unique per post.
- Use the board selected for the automation order unless user changes it.

## Quality Gate Before Pin Creation

Pin can be created only if all checks pass:

```json
{
  "bloggerUrlPresent": true,
  "destinationUrlMatchesBloggerUrl": true,
  "pinterestConnected": true,
  "boardSelected": true,
  "boardAccessible": true,
  "titleValid": true,
  "descriptionValid": true,
  "hashtagsValid": true,
  "imageUrlPublic": true,
  "spamRiskAcceptable": true,
  "duplicatePinNotFound": true
}
```

## Final Pin Statuses

- `draft`: assets generated but not posted.
- `ready`: all validation passed.
- `creating`: Pinterest API call in progress.
- `created`: Pinterest Pin created and saved.
- `failed`: Pin creation failed.

## References

- Pinterest API content and Pin creation: https://developer.pinterest.com/docs/content/
- Pinterest API authentication: https://developers.pinterest.com/docs/getting-started/authentication/
- Pinterest community guidelines: https://policy.pinterest.com/community-guidelines
- Pinterest spam policies: https://policy.pinterest.com/en/community-guidelines#section-spam
- Pinterest creative best practices: https://business.pinterest.com/creative-best-practices/

# Backend API Plan: PinBlog AI Automator

## Document Metadata

- Product: PinBlog AI Automator
- Backend stack: Next.js App Router route handlers, Supabase PostgreSQL, Prisma
- External APIs: Gemini API, Blogger API, Pinterest API
- Scheduler: Vercel Cron
- Deployment: Vercel
- API style: JSON REST endpoints under `app/api`

## API Design Principles

- Use Next.js App Router Route Handlers under `app/api/**/route.ts`.
- Use Prisma for all application database reads/writes.
- Use Supabase Auth for session identity.
- Validate every body/query/path parameter with Zod.
- Return a consistent JSON response shape.
- Keep external provider calls inside service/provider modules, not route handlers.
- Never return plaintext Gemini API keys, OAuth tokens, refresh tokens, or provider auth headers.
- Every automation step must write logs before and after external API calls.
- Any route that can create Blogger posts or Pinterest Pins must be duplicate-safe.

## Standard Response Shape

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
    "code": "VALIDATION_ERROR",
    "message": "Project name is required.",
    "retryable": false,
    "correlationId": "req_01hwxyz"
  }
}
```

## Shared Auth Requirements

- `public`: no authenticated session required.
- `user`: authenticated app user required.
- `admin`: authenticated user with `role = admin`.
- `cron`: valid `CRON_SECRET` required.
- `oauth-callback`: signed OAuth state required.

## Core Database Tables Used

- `users`
- `user_settings`
- `projects`
- `automation_orders`
- `posts`
- `seo_metadata`
- `blog_images`
- `pinterest_boards`
- `pinterest_pins`
- `publishing_accounts`
- `publishing_jobs`
- `ai_generation_logs`
- `error_logs`
- `ads_readiness_checklist`
- `analytics_snapshots`

## 1. Authentication APIs

### 1.1 Signup

- Endpoint: `/api/auth/signup`
- Method: `POST`
- Authentication: `public`
- Tables used: `users`, `user_settings`
- Request body:

```json
{
  "email": "creator@example.com",
  "password": "StrongPassword123!",
  "fullName": "Asha Sharma"
}
```

- Validation rules:
  - `email` must be valid email.
  - `password` minimum 8 characters.
  - `fullName` max 120 characters.
  - Email must not already exist.
- Response body:

```json
{
  "ok": true,
  "data": {
    "userId": "4a76e3e2-0e68-47f9-9f2b-111111111111",
    "email": "creator@example.com",
    "needsEmailConfirmation": false
  }
}
```

- Success response: `201 Created`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "EMAIL_ALREADY_EXISTS",
    "message": "An account already exists for this email.",
    "retryable": false,
    "correlationId": "req_signup_001"
  }
}
```

### 1.2 Login

- Endpoint: `/api/auth/login`
- Method: `POST`
- Authentication: `public`
- Tables used: `users`
- Request body:

```json
{
  "email": "creator@example.com",
  "password": "StrongPassword123!"
}
```

- Validation rules:
  - `email` must be valid email.
  - `password` required.
  - Apply login rate limit by IP and email.
- Response body:

```json
{
  "ok": true,
  "data": {
    "user": {
      "id": "4a76e3e2-0e68-47f9-9f2b-111111111111",
      "email": "creator@example.com",
      "role": "user"
    }
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password.",
    "retryable": false,
    "correlationId": "req_login_001"
  }
}
```

### 1.3 Logout

- Endpoint: `/api/auth/logout`
- Method: `POST`
- Authentication: `user`
- Tables used: none required
- Request body:

```json
{}
```

- Validation rules:
  - Active session required.
- Response body:

```json
{
  "ok": true,
  "data": {
    "loggedOut": true
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "You must be logged in.",
    "retryable": false,
    "correlationId": "req_logout_001"
  }
}
```

### 1.4 Current Session

- Endpoint: `/api/auth/session`
- Method: `GET`
- Authentication: `public`
- Tables used: `users`, `user_settings`
- Request body: none
- Example request:

```text
GET /api/auth/session
```

- Validation rules:
  - If session exists, sync local user profile.
  - If no session exists, return `user: null`.
- Response body:

```json
{
  "ok": true,
  "data": {
    "user": {
      "id": "4a76e3e2-0e68-47f9-9f2b-111111111111",
      "email": "creator@example.com",
      "role": "user",
      "timezone": "Asia/Kolkata"
    }
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "SESSION_LOOKUP_FAILED",
    "message": "Unable to read current session.",
    "retryable": true,
    "correlationId": "req_session_001"
  }
}
```

## 2. Projects APIs

### 2.1 List Projects

- Endpoint: `/api/projects`
- Method: `GET`
- Authentication: `user`
- Tables used: `projects`, `automation_orders`, `ads_readiness_checklist`
- Request body: none
- Example request:

```text
GET /api/projects?status=active
```

- Validation rules:
  - `status` optional enum: `draft`, `active`, `paused`, `archived`.
  - Only return projects owned by current user.
- Response body:

```json
{
  "ok": true,
  "data": {
    "items": [
      {
        "id": "proj_001",
        "name": "Home Decor Blog",
        "status": "active",
        "automationStatus": "active",
        "adsStatus": "passed",
        "scheduleTime": "09:00:00",
        "timezone": "Asia/Kolkata"
      }
    ]
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "PROJECT_LIST_FAILED",
    "message": "Unable to load projects.",
    "retryable": true,
    "correlationId": "req_projects_001"
  }
}
```

### 2.2 Create Project

- Endpoint: `/api/projects`
- Method: `POST`
- Authentication: `user`
- Tables used: `projects`, `ads_readiness_checklist`
- Request body:

```json
{
  "name": "Home Decor Blog",
  "slug": "home-decor-blog",
  "niche": "Home decor",
  "targetAudience": "Beginners decorating small apartments",
  "language": "English",
  "tone": "Helpful",
  "defaultKeywords": ["small apartment decor", "budget home decor"],
  "excludedTopics": ["luxury renovations"],
  "scheduleTime": "09:00:00",
  "timezone": "Asia/Kolkata"
}
```

- Validation rules:
  - `name`, `slug`, `niche`, `targetAudience` required.
  - `slug` lowercase, URL-safe, unique per user.
  - `scheduleTime` valid SQL time.
  - `timezone` valid IANA timezone.
- Response body:

```json
{
  "ok": true,
  "data": {
    "project": {
      "id": "proj_001",
      "name": "Home Decor Blog",
      "slug": "home-decor-blog",
      "automationStatus": "draft"
    }
  }
}
```

- Success response: `201 Created`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "PROJECT_SLUG_EXISTS",
    "message": "A project with this slug already exists.",
    "retryable": false,
    "correlationId": "req_project_create_001"
  }
}
```

### 2.3 Get Project

- Endpoint: `/api/projects/[projectId]`
- Method: `GET`
- Authentication: `user`
- Tables used: `projects`, `automation_orders`, `publishing_accounts`, `pinterest_boards`
- Request body: none
- Example request:

```text
GET /api/projects/proj_001
```

- Validation rules:
  - `projectId` required.
  - Project must belong to current user.
- Response body:

```json
{
  "ok": true,
  "data": {
    "project": {
      "id": "proj_001",
      "name": "Home Decor Blog",
      "niche": "Home decor",
      "setup": {
        "geminiConnected": true,
        "bloggerConnected": true,
        "pinterestConnected": false,
        "boardSelected": false
      }
    }
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "PROJECT_NOT_FOUND",
    "message": "Project not found.",
    "retryable": false,
    "correlationId": "req_project_get_001"
  }
}
```

### 2.4 Update Project

- Endpoint: `/api/projects/[projectId]`
- Method: `PATCH`
- Authentication: `user`
- Tables used: `projects`
- Request body:

```json
{
  "name": "Home Decor Ideas",
  "targetAudience": "DIY home decorators",
  "tone": "Friendly",
  "automationStatus": "paused"
}
```

- Validation rules:
  - Project must belong to current user.
  - Only whitelisted fields can be changed.
  - `automationStatus` enum only.
- Response body:

```json
{
  "ok": true,
  "data": {
    "project": {
      "id": "proj_001",
      "name": "Home Decor Ideas",
      "automationStatus": "paused"
    }
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid automation status.",
    "retryable": false,
    "correlationId": "req_project_update_001"
  }
}
```

### 2.5 Archive Project

- Endpoint: `/api/projects/[projectId]`
- Method: `DELETE`
- Authentication: `user`
- Tables used: `projects`, `automation_orders`
- Request body:

```json
{
  "archiveReason": "No longer using this blog"
}
```

- Validation rules:
  - Project must belong to current user.
  - Archive instead of hard delete.
  - Pause active automation orders.
- Response body:

```json
{
  "ok": true,
  "data": {
    "archived": true,
    "projectId": "proj_001"
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "PROJECT_ARCHIVE_FAILED",
    "message": "Unable to archive project.",
    "retryable": true,
    "correlationId": "req_project_delete_001"
  }
}
```

## 3. Automation Order APIs

### 3.1 List Automation Orders

- Endpoint: `/api/automation-orders`
- Method: `GET`
- Authentication: `user`
- Tables used: `automation_orders`, `projects`
- Request body: none
- Example request:

```text
GET /api/automation-orders?projectId=proj_001&status=active
```

- Validation rules:
  - `projectId` optional but must belong to current user.
  - `status` optional enum.
- Response body:

```json
{
  "ok": true,
  "data": {
    "items": [
      {
        "id": "order_001",
        "projectId": "proj_001",
        "automationStatus": "active",
        "scheduleTime": "09:00:00",
        "timezone": "Asia/Kolkata",
        "pinterestBoardId": "987654321"
      }
    ]
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "ORDER_LIST_FAILED",
    "message": "Unable to load automation orders.",
    "retryable": true,
    "correlationId": "req_orders_001"
  }
}
```

### 3.2 Create Automation Order

- Endpoint: `/api/automation-orders`
- Method: `POST`
- Authentication: `user`
- Tables used: `automation_orders`, `projects`, `publishing_accounts`, `pinterest_boards`
- Request body:

```json
{
  "projectId": "proj_001",
  "name": "Daily 9 AM automation",
  "topicMode": "ai_generated",
  "keywordList": ["small apartment decor", "storage ideas"],
  "contentLength": "medium",
  "minSeoScore": 75,
  "geminiModel": "gemini-2.5-flash",
  "geminiAccountId": "acct_gemini_001",
  "bloggerAccountId": "acct_blogger_001",
  "pinterestAccountId": "acct_pinterest_001",
  "bloggerBlogId": "123456789",
  "pinterestBoardId": "987654321",
  "autoPublish": false,
  "draftMode": true
}
```

- Validation rules:
  - All account IDs must belong to current user.
  - Provider account types must match requested provider.
  - `pinterestBoardId` must be cached and accessible.
  - `minSeoScore` must be 0 to 100.
  - Default schedule is `09:00:00` in `Asia/Kolkata`.
- Response body:

```json
{
  "ok": true,
  "data": {
    "order": {
      "id": "order_001",
      "automationStatus": "active",
      "scheduleTime": "09:00:00",
      "timezone": "Asia/Kolkata",
      "nextRunAt": "2026-05-26T03:30:00.000Z"
    }
  }
}
```

- Success response: `201 Created`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "SETUP_INCOMPLETE",
    "message": "Pinterest board must be selected before creating automation.",
    "retryable": false,
    "correlationId": "req_order_create_001"
  }
}
```

### 3.3 Get Automation Order

- Endpoint: `/api/automation-orders/[orderId]`
- Method: `GET`
- Authentication: `user`
- Tables used: `automation_orders`, `projects`, `publishing_accounts`, `pinterest_boards`
- Request body: none
- Example request:

```text
GET /api/automation-orders/order_001
```

- Validation rules:
  - Order must belong to current user.
- Response body:

```json
{
  "ok": true,
  "data": {
    "order": {
      "id": "order_001",
      "projectId": "proj_001",
      "automationStatus": "active",
      "topicMode": "ai_generated",
      "scheduleTime": "09:00:00",
      "timezone": "Asia/Kolkata"
    }
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "ORDER_NOT_FOUND",
    "message": "Automation order not found.",
    "retryable": false,
    "correlationId": "req_order_get_001"
  }
}
```

### 3.4 Update Automation Order

- Endpoint: `/api/automation-orders/[orderId]`
- Method: `PATCH`
- Authentication: `user`
- Tables used: `automation_orders`
- Request body:

```json
{
  "automationStatus": "paused",
  "minSeoScore": 80,
  "autoPublish": true,
  "draftMode": false
}
```

- Validation rules:
  - Order must belong to current user.
  - `automationStatus` enum only.
  - `minSeoScore` must be 0 to 100.
  - If `autoPublish` is true, integrations and ads checklist must be valid.
- Response body:

```json
{
  "ok": true,
  "data": {
    "order": {
      "id": "order_001",
      "automationStatus": "paused",
      "minSeoScore": 80
    }
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "AUTO_PUBLISH_BLOCKED",
    "message": "Ads readiness checklist must be completed before auto-publish.",
    "retryable": false,
    "correlationId": "req_order_update_001"
  }
}
```

### 3.5 Manual Test Run

- Endpoint: `/api/automation-orders/[orderId]/run-test`
- Method: `POST`
- Authentication: `user`
- Tables used: `automation_orders`, `publishing_jobs`, `posts`, `blog_images`, `pinterest_pins`, `ai_generation_logs`, `error_logs`
- Request body:

```json
{
  "mode": "draft",
  "topic": "10 small apartment decor ideas for beginners"
}
```

- Validation rules:
  - Order must belong to current user.
  - Provider accounts must be connected.
  - Apply per-user manual run rate limit.
  - `topic` optional, max 180 characters.
- Response body:

```json
{
  "ok": true,
  "data": {
    "jobId": "job_test_001",
    "status": "queued",
    "mode": "draft"
  }
}
```

- Success response: `202 Accepted`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "RATE_LIMITED",
    "message": "Manual test run limit reached. Try again later.",
    "retryable": true,
    "correlationId": "req_order_run_001"
  }
}
```

## 4. Gemini Topic Generation API

### 4.1 Generate Topic

- Endpoint: `/api/ai/topics/generate`
- Method: `POST`
- Authentication: `user`
- Tables used: `projects`, `publishing_accounts`, `ai_generation_logs`, `error_logs`
- Request body:

```json
{
  "projectId": "proj_001",
  "geminiAccountId": "acct_gemini_001",
  "niche": "Home decor",
  "targetAudience": "Beginners decorating small apartments",
  "keywords": ["budget decor", "small apartment"],
  "language": "English"
}
```

- Validation rules:
  - Project and Gemini account must belong to current user.
  - Gemini account must be connected.
  - `niche`, `targetAudience`, `language` required.
  - Rate limit by user and Gemini account.
- Response body:

```json
{
  "ok": true,
  "data": {
    "topic": "10 budget-friendly small apartment decor ideas",
    "focusKeyword": "small apartment decor ideas",
    "searchIntent": "informational",
    "generationLogId": "ai_log_001"
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "GEMINI_QUOTA_EXCEEDED",
    "message": "Gemini quota limit reached. Try again after the provider limit resets.",
    "retryable": true,
    "correlationId": "req_topic_001"
  }
}
```

## 5. Gemini Blog Generation API

### 5.1 Generate Blog Post

- Endpoint: `/api/ai/blogs/generate`
- Method: `POST`
- Authentication: `user`
- Tables used: `projects`, `automation_orders`, `publishing_accounts`, `posts`, `seo_metadata`, `blog_images`, `ai_generation_logs`, `error_logs`
- Request body:

```json
{
  "projectId": "proj_001",
  "automationOrderId": "order_001",
  "geminiAccountId": "acct_gemini_001",
  "topic": "10 budget-friendly small apartment decor ideas",
  "niche": "Home decor",
  "targetAudience": "Beginners decorating small apartments",
  "language": "English",
  "tone": "Helpful",
  "contentLength": "medium"
}
```

- Validation rules:
  - Project/order/account must belong to current user.
  - `topic`, `niche`, `targetAudience`, `language`, `tone` required.
  - Gemini output must validate against structured schema.
  - Reject missing title, slug, article body, meta description, or image prompt.
- Response body:

```json
{
  "ok": true,
  "data": {
    "post": {
      "id": "post_001",
      "title": "10 Budget-Friendly Small Apartment Decor Ideas",
      "slug": "budget-friendly-small-apartment-decor-ideas",
      "status": "generated"
    },
    "seo": {
      "score": 82,
      "status": "publish_ready"
    },
    "image": {
      "id": "img_001",
      "status": "prompt_ready"
    }
  }
}
```

- Success response: `201 Created`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "GEMINI_OUTPUT_INVALID",
    "message": "Gemini returned incomplete blog content. Please retry.",
    "retryable": true,
    "correlationId": "req_blog_001"
  }
}
```

## 6. SEO Metadata Generation API

### 6.1 Generate or Recalculate SEO Metadata

- Endpoint: `/api/ai/seo/generate`
- Method: `POST`
- Authentication: `user`
- Tables used: `posts`, `seo_metadata`, `publishing_accounts`, `ai_generation_logs`, `error_logs`
- Request body:

```json
{
  "postId": "post_001",
  "focusKeyword": "small apartment decor ideas",
  "recalculate": true
}
```

- Validation rules:
  - Post must belong to current user.
  - `focusKeyword` optional but max 120 characters.
  - Article body must not be empty.
  - SEO score must be 0 to 100.
- Response body:

```json
{
  "ok": true,
  "data": {
    "seo": {
      "id": "seo_001",
      "postId": "post_001",
      "seoTitle": "10 Budget-Friendly Small Apartment Decor Ideas",
      "metaDescription": "Discover beginner-friendly apartment decor ideas on a budget.",
      "seoScore": 84,
      "status": "publish_ready",
      "failedChecks": []
    }
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "POST_CONTENT_MISSING",
    "message": "Post content is required before running SEO checks.",
    "retryable": false,
    "correlationId": "req_seo_001"
  }
}
```

## 7. Image Prompt Generation API

### 7.1 Generate Image Prompt

- Endpoint: `/api/ai/images/prompt`
- Method: `POST`
- Authentication: `user`
- Tables used: `posts`, `blog_images`, `publishing_accounts`, `ai_generation_logs`, `error_logs`
- Request body:

```json
{
  "postId": "post_001",
  "imageType": "pinterest",
  "style": "clean editorial",
  "aspectRatio": "1000:1500"
}
```

- Validation rules:
  - Post must belong to current user.
  - `imageType` enum: `blog`, `pinterest`.
  - `aspectRatio` allowed: `16:9`, `4:3`, `1:1`, `1000:1500`.
  - Gemini account must be connected if generating prompt with AI.
- Response body:

```json
{
  "ok": true,
  "data": {
    "image": {
      "id": "img_001",
      "prompt": "A bright small apartment living room with budget-friendly decor...",
      "altText": "Small apartment living room with budget-friendly decor ideas",
      "status": "prompt_ready"
    }
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "IMAGE_PROMPT_FAILED",
    "message": "Unable to generate image prompt.",
    "retryable": true,
    "correlationId": "req_image_prompt_001"
  }
}
```

### 7.2 Save Image URL

- Endpoint: `/api/images/[imageId]`
- Method: `PATCH`
- Authentication: `user`
- Tables used: `blog_images`
- Request body:

```json
{
  "blogImageUrl": "https://cdn.example.com/blog-image.jpg",
  "pinterestImageUrl": "https://cdn.example.com/pinterest-image.jpg",
  "altText": "Small apartment living room with budget decor"
}
```

- Validation rules:
  - Image must belong to current user.
  - URLs must be HTTPS and publicly accessible.
  - `altText` required.
- Response body:

```json
{
  "ok": true,
  "data": {
    "image": {
      "id": "img_001",
      "blogImageUrl": "https://cdn.example.com/blog-image.jpg",
      "pinterestImageUrl": "https://cdn.example.com/pinterest-image.jpg",
      "status": "ready"
    }
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "IMAGE_URL_NOT_PUBLIC",
    "message": "Pinterest image URL must be publicly accessible.",
    "retryable": false,
    "correlationId": "req_image_save_001"
  }
}
```

## 8. Blogger Account Connection APIs

### 8.1 Start Blogger OAuth

- Endpoint: `/api/integrations/blogger/oauth/start`
- Method: `GET`
- Authentication: `user`
- Tables used: none before callback
- Request body: none
- Example request:

```text
GET /api/integrations/blogger/oauth/start?projectId=proj_001
```

- Validation rules:
  - User session required.
  - `projectId` optional but must belong to user if present.
  - Create signed OAuth state with nonce and provider.
- Response body:

```json
{
  "ok": true,
  "data": {
    "redirectUrl": "https://accounts.google.com/o/oauth2/v2/auth?client_id=..."
  }
}
```

- Success response: `200 OK` or `302 Redirect`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "OAUTH_START_FAILED",
    "message": "Unable to start Blogger connection.",
    "retryable": true,
    "correlationId": "req_blogger_oauth_start_001"
  }
}
```

### 8.2 Blogger OAuth Callback

- Endpoint: `/api/integrations/blogger/oauth/callback`
- Method: `GET`
- Authentication: `oauth-callback`
- Tables used: `publishing_accounts`, `error_logs`
- Request body: none
- Example request:

```text
GET /api/integrations/blogger/oauth/callback?code=abc&state=signed_state
```

- Validation rules:
  - `code` required.
  - `state` required and signed.
  - OAuth scope must include Blogger permission.
  - Store encrypted access and refresh tokens.
- Response body:

```json
{
  "ok": true,
  "data": {
    "provider": "blogger",
    "connectionStatus": "connected"
  }
}
```

- Success response: `302 Redirect` to Blogger connection page
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "BLOGGER_OAUTH_FAILED",
    "message": "Blogger authorization failed. Please try connecting again.",
    "retryable": true,
    "correlationId": "req_blogger_oauth_callback_001"
  }
}
```

### 8.3 Disconnect Blogger

- Endpoint: `/api/integrations/blogger/disconnect`
- Method: `POST`
- Authentication: `user`
- Tables used: `publishing_accounts`, `automation_orders`
- Request body:

```json
{
  "accountId": "acct_blogger_001"
}
```

- Validation rules:
  - Account must belong to current user and provider must be `blogger`.
  - Pause automation orders that depend on this account.
- Response body:

```json
{
  "ok": true,
  "data": {
    "accountId": "acct_blogger_001",
    "connectionStatus": "disabled",
    "pausedOrders": 1
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "BLOGGER_DISCONNECT_FAILED",
    "message": "Unable to disconnect Blogger.",
    "retryable": true,
    "correlationId": "req_blogger_disconnect_001"
  }
}
```

## 9. Blogger Blog Listing API

### 9.1 List Blogger Blogs

- Endpoint: `/api/integrations/blogger/blogs`
- Method: `GET`
- Authentication: `user`
- Tables used: `publishing_accounts`, `error_logs`
- Request body: none
- Example request:

```text
GET /api/integrations/blogger/blogs?accountId=acct_blogger_001
```

- Validation rules:
  - Account must belong to current user and provider must be `blogger`.
  - Token must be refreshable if expired.
- Response body:

```json
{
  "ok": true,
  "data": {
    "blogs": [
      {
        "id": "123456789",
        "name": "Home Decor Blog",
        "url": "https://example.blogspot.com/"
      }
    ]
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "BLOGGER_TOKEN_EXPIRED",
    "message": "Blogger connection expired. Reconnect Blogger to continue.",
    "retryable": false,
    "correlationId": "req_blogger_blogs_001"
  }
}
```

## 10. Publish Post To Blogger API

### 10.1 Publish Blogger Post

- Endpoint: `/api/blogger/posts/publish`
- Method: `POST`
- Authentication: `user`
- Tables used: `posts`, `seo_metadata`, `blog_images`, `publishing_accounts`, `publishing_jobs`, `error_logs`
- Request body:

```json
{
  "postId": "post_001",
  "bloggerAccountId": "acct_blogger_001",
  "bloggerBlogId": "123456789",
  "isDraft": true
}
```

- Validation rules:
  - Post and Blogger account must belong to current user.
  - Blogger account provider must be `blogger`.
  - SEO score must meet post/order threshold unless user manually overrides.
  - If `blogger_post_id` already exists, fetch/reconcile instead of creating duplicate.
  - HTML must be sanitized before publishing.
- Response body:

```json
{
  "ok": true,
  "data": {
    "post": {
      "id": "post_001",
      "status": "published",
      "bloggerPostId": "9876543210",
      "bloggerPostUrl": "https://example.blogspot.com/2026/05/budget-decor.html",
      "publishedAt": "2026-05-25T03:35:00.000Z"
    }
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "BLOGGER_PUBLISH_FAILED",
    "message": "Blogger rejected the post. Review content and try again.",
    "retryable": true,
    "correlationId": "req_blogger_publish_001"
  }
}
```

## 11. Pinterest Account Connection APIs

### 11.1 Start Pinterest OAuth

- Endpoint: `/api/integrations/pinterest/oauth/start`
- Method: `GET`
- Authentication: `user`
- Tables used: none before callback
- Request body: none
- Example request:

```text
GET /api/integrations/pinterest/oauth/start?projectId=proj_001
```

- Validation rules:
  - User session required.
  - Create signed OAuth state.
  - Request `boards:read`, `pins:read`, and `pins:write` scopes.
- Response body:

```json
{
  "ok": true,
  "data": {
    "redirectUrl": "https://www.pinterest.com/oauth/?client_id=..."
  }
}
```

- Success response: `200 OK` or `302 Redirect`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "PINTEREST_OAUTH_START_FAILED",
    "message": "Unable to start Pinterest connection.",
    "retryable": true,
    "correlationId": "req_pinterest_oauth_start_001"
  }
}
```

### 11.2 Pinterest OAuth Callback

- Endpoint: `/api/integrations/pinterest/oauth/callback`
- Method: `GET`
- Authentication: `oauth-callback`
- Tables used: `publishing_accounts`, `error_logs`
- Request body: none
- Example request:

```text
GET /api/integrations/pinterest/oauth/callback?code=abc&state=signed_state
```

- Validation rules:
  - `code` required.
  - `state` required and signed.
  - Required scopes must be present.
  - Store encrypted access/refresh tokens.
- Response body:

```json
{
  "ok": true,
  "data": {
    "provider": "pinterest",
    "connectionStatus": "connected"
  }
}
```

- Success response: `302 Redirect` to Pinterest connection page
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "PINTEREST_OAUTH_FAILED",
    "message": "Pinterest authorization failed. Please try connecting again.",
    "retryable": true,
    "correlationId": "req_pinterest_oauth_callback_001"
  }
}
```

### 11.3 Disconnect Pinterest

- Endpoint: `/api/integrations/pinterest/disconnect`
- Method: `POST`
- Authentication: `user`
- Tables used: `publishing_accounts`, `automation_orders`, `pinterest_boards`
- Request body:

```json
{
  "accountId": "acct_pinterest_001"
}
```

- Validation rules:
  - Account must belong to current user and provider must be `pinterest`.
  - Pause automation orders that depend on this account.
- Response body:

```json
{
  "ok": true,
  "data": {
    "accountId": "acct_pinterest_001",
    "connectionStatus": "disabled",
    "pausedOrders": 1
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "PINTEREST_DISCONNECT_FAILED",
    "message": "Unable to disconnect Pinterest.",
    "retryable": true,
    "correlationId": "req_pinterest_disconnect_001"
  }
}
```

## 12. Pinterest Board Listing APIs

### 12.1 List Pinterest Boards

- Endpoint: `/api/integrations/pinterest/boards`
- Method: `GET`
- Authentication: `user`
- Tables used: `publishing_accounts`, `pinterest_boards`, `error_logs`
- Request body: none
- Example request:

```text
GET /api/integrations/pinterest/boards?accountId=acct_pinterest_001
```

- Validation rules:
  - Account must belong to current user and provider must be `pinterest`.
  - Token must be valid or refreshable.
  - Cache returned boards in `pinterest_boards`.
- Response body:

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

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "PINTEREST_BOARD_LIST_FAILED",
    "message": "Unable to load Pinterest boards.",
    "retryable": true,
    "correlationId": "req_pinterest_boards_001"
  }
}
```

### 12.2 Select Pinterest Board

- Endpoint: `/api/integrations/pinterest/boards/select`
- Method: `POST`
- Authentication: `user`
- Tables used: `pinterest_boards`, `projects`, `automation_orders`
- Request body:

```json
{
  "projectId": "proj_001",
  "pinterestBoardRowId": "board_row_001"
}
```

- Validation rules:
  - Project and board must belong to current user.
  - Board account must be connected.
  - Save board row and external `pinterest_board_id`.
- Response body:

```json
{
  "ok": true,
  "data": {
    "selectedBoard": {
      "id": "board_row_001",
      "pinterestBoardId": "987654321",
      "name": "Home Decor Ideas"
    }
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "PINTEREST_BOARD_INVALID",
    "message": "Selected Pinterest board is no longer accessible.",
    "retryable": false,
    "correlationId": "req_pinterest_board_select_001"
  }
}
```

## 13. Create Pinterest Pin API

### 13.1 Create Pinterest Pin

- Endpoint: `/api/pinterest/pins/create`
- Method: `POST`
- Authentication: `user`
- Tables used: `posts`, `blog_images`, `pinterest_pins`, `pinterest_boards`, `publishing_accounts`, `publishing_jobs`, `error_logs`
- Request body:

```json
{
  "postId": "post_001",
  "pinterestAccountId": "acct_pinterest_001",
  "pinterestBoardId": "987654321",
  "title": "10 Budget Small Apartment Decor Ideas",
  "description": "Save these beginner-friendly small apartment decor ideas for your next room refresh.",
  "pinterestImageUrl": "https://cdn.example.com/pinterest-image.jpg"
}
```

- Validation rules:
  - Post must belong to current user.
  - Post must have `blogger_post_url`.
  - Pinterest account must belong to current user and provider must be `pinterest`.
  - `pinterestBoardId` must match a cached board for account.
  - `pinterestImageUrl` must be public HTTPS.
  - Pin `destination_url` must equal post `blogger_post_url`.
  - If `pinterest_pin_id` already exists for the job/post, reconcile instead of duplicate create.
- Response body:

```json
{
  "ok": true,
  "data": {
    "pin": {
      "id": "pin_row_001",
      "pinterestPinId": "111222333",
      "pinterestPinUrl": "https://www.pinterest.com/pin/111222333/",
      "pinterestBoardId": "987654321",
      "destinationUrl": "https://example.blogspot.com/2026/05/budget-decor.html",
      "status": "created",
      "publishedAt": "2026-05-25T03:40:00.000Z"
    }
  }
}
```

- Success response: `201 Created`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "PINTEREST_PIN_FAILED",
    "message": "Pinterest Pin creation failed. Check board access and image URL.",
    "retryable": true,
    "correlationId": "req_pin_create_001"
  }
}
```

## 14. Publishing Logs APIs

### 14.1 List Publishing Jobs

- Endpoint: `/api/publishing/jobs`
- Method: `GET`
- Authentication: `user`
- Tables used: `publishing_jobs`, `projects`, `posts`, `pinterest_pins`, `error_logs`
- Request body: none
- Example request:

```text
GET /api/publishing/jobs?projectId=proj_001&status=failed&page=1&pageSize=20
```

- Validation rules:
  - `projectId` optional but must belong to current user.
  - `status` optional enum.
  - `pageSize` max 100.
- Response body:

```json
{
  "ok": true,
  "data": {
    "items": [
      {
        "id": "job_001",
        "status": "failed",
        "currentStep": "create_pinterest_pin",
        "retryEligible": true,
        "failureCode": "PINTEREST_PIN_FAILED",
        "createdAt": "2026-05-25T03:30:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "total": 1
    }
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "JOB_LIST_FAILED",
    "message": "Unable to load publishing logs.",
    "retryable": true,
    "correlationId": "req_jobs_001"
  }
}
```

### 14.2 Get Publishing Job Detail

- Endpoint: `/api/publishing/jobs/[jobId]`
- Method: `GET`
- Authentication: `user`
- Tables used: `publishing_jobs`, `posts`, `blog_images`, `pinterest_pins`, `ai_generation_logs`, `error_logs`
- Request body: none
- Example request:

```text
GET /api/publishing/jobs/job_001
```

- Validation rules:
  - Job must belong to current user.
- Response body:

```json
{
  "ok": true,
  "data": {
    "job": {
      "id": "job_001",
      "status": "failed",
      "currentStep": "create_pinterest_pin",
      "retryEligible": true,
      "steps": [
        {
          "step": "publish_blogger",
          "status": "completed",
          "message": "Blogger post published."
        },
        {
          "step": "create_pinterest_pin",
          "status": "failed",
          "message": "Image URL was not accessible."
        }
      ]
    }
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "JOB_NOT_FOUND",
    "message": "Publishing job not found.",
    "retryable": false,
    "correlationId": "req_job_detail_001"
  }
}
```

## 15. Retry Failed Job API

### 15.1 Retry Publishing Job

- Endpoint: `/api/publishing/jobs/[jobId]/retry`
- Method: `POST`
- Authentication: `user`
- Tables used: `publishing_jobs`, `posts`, `blog_images`, `pinterest_pins`, `publishing_accounts`, `ai_generation_logs`, `error_logs`
- Request body:

```json
{
  "retryFromStep": "create_pinterest_pin",
  "force": false
}
```

- Validation rules:
  - Job must belong to current user.
  - Job status must be `failed` or `retry_scheduled`.
  - `retryEligible` must be true unless `force` is allowed by admin-only flow.
  - Resume from failed step.
  - Never duplicate Blogger post or Pinterest Pin if external IDs already exist.
- Response body:

```json
{
  "ok": true,
  "data": {
    "job": {
      "id": "job_001",
      "status": "queued",
      "retryCount": 2,
      "currentStep": "create_pinterest_pin"
    }
  }
}
```

- Success response: `202 Accepted`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "RETRY_NOT_ELIGIBLE",
    "message": "This job cannot be retried until Blogger is reconnected.",
    "retryable": false,
    "correlationId": "req_retry_001"
  }
}
```

## 16. Ads Readiness Checklist APIs

### 16.1 Get Ads Readiness Checklist

- Endpoint: `/api/ads-readiness/[projectId]`
- Method: `GET`
- Authentication: `user`
- Tables used: `projects`, `ads_readiness_checklist`
- Request body: none
- Example request:

```text
GET /api/ads-readiness/proj_001?postId=post_001
```

- Validation rules:
  - Project must belong to current user.
  - Optional `postId` must belong to project.
- Response body:

```json
{
  "ok": true,
  "data": {
    "checklist": {
      "id": "ads_001",
      "adsStatus": "needs_review",
      "hasAdsEnabled": true,
      "originalContentCheck": true,
      "prohibitedContentCheck": true,
      "invalidTrafficPolicyCheck": false
    }
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "ADS_CHECKLIST_NOT_FOUND",
    "message": "Ads readiness checklist not found.",
    "retryable": false,
    "correlationId": "req_ads_get_001"
  }
}
```

### 16.2 Update Ads Readiness Checklist

- Endpoint: `/api/ads-readiness/[projectId]`
- Method: `PATCH`
- Authentication: `user`
- Tables used: `projects`, `posts`, `ads_readiness_checklist`
- Request body:

```json
{
  "postId": "post_001",
  "hasAdsEnabled": true,
  "privacyPolicyUrl": "https://example.blogspot.com/p/privacy.html",
  "contactPageUrl": "https://example.blogspot.com/p/contact.html",
  "originalContentCheck": true,
  "prohibitedContentCheck": true,
  "navigationCheck": true,
  "mobileFriendlyCheck": true,
  "adPlacementCheck": true,
  "invalidTrafficPolicyCheck": true,
  "notes": "Reviewed before publishing."
}
```

- Validation rules:
  - Project must belong to current user.
  - URLs must be valid HTTPS URLs.
  - `postId` optional for site-level checklist.
  - Derive `adsStatus` from checklist completion.
- Response body:

```json
{
  "ok": true,
  "data": {
    "checklist": {
      "id": "ads_001",
      "adsStatus": "passed",
      "lastCheckedAt": "2026-05-25T10:20:00.000Z"
    }
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "INVALID_POLICY_URL",
    "message": "Privacy policy URL must be a valid HTTPS URL.",
    "retryable": false,
    "correlationId": "req_ads_update_001"
  }
}
```

## 17. Analytics Dashboard APIs

### 17.1 Get Analytics Summary

- Endpoint: `/api/analytics/summary`
- Method: `GET`
- Authentication: `user`
- Tables used: `projects`, `posts`, `pinterest_pins`, `analytics_snapshots`
- Request body: none
- Example request:

```text
GET /api/analytics/summary?projectId=proj_001&from=2026-05-01&to=2026-05-25
```

- Validation rules:
  - `projectId` optional but must belong to current user.
  - `from` and `to` must be valid dates.
  - Date range max 365 days for MVP.
- Response body:

```json
{
  "ok": true,
  "data": {
    "summary": {
      "bloggerPageViews": 1250,
      "pinterestImpressions": 8400,
      "pinterestClicks": 320,
      "pinterestSaves": 96,
      "estimatedRevenue": 12.45
    },
    "trend": [
      {
        "date": "2026-05-25",
        "bloggerPageViews": 120,
        "pinterestClicks": 28
      }
    ]
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "ANALYTICS_LOAD_FAILED",
    "message": "Unable to load analytics summary.",
    "retryable": true,
    "correlationId": "req_analytics_summary_001"
  }
}
```

### 17.2 Create Manual Analytics Snapshot

- Endpoint: `/api/analytics/snapshots`
- Method: `POST`
- Authentication: `user`
- Tables used: `projects`, `posts`, `pinterest_pins`, `analytics_snapshots`
- Request body:

```json
{
  "projectId": "proj_001",
  "postId": "post_001",
  "pinterestPinRowId": "pin_row_001",
  "snapshotDate": "2026-05-25",
  "source": "manual",
  "bloggerPageViews": 120,
  "pinterestImpressions": 900,
  "pinterestClicks": 28,
  "pinterestSaves": 10,
  "estimatedRevenue": 1.25
}
```

- Validation rules:
  - Project/post/pin must belong to current user.
  - Metrics must be non-negative numbers.
  - `snapshotDate` required.
- Response body:

```json
{
  "ok": true,
  "data": {
    "snapshot": {
      "id": "analytics_001",
      "snapshotDate": "2026-05-25",
      "source": "manual"
    }
  }
}
```

- Success response: `201 Created`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "INVALID_ANALYTICS_METRIC",
    "message": "Pinterest clicks must be zero or greater.",
    "retryable": false,
    "correlationId": "req_analytics_snapshot_001"
  }
}
```

## 18. User Settings APIs

### 18.1 Get User Settings

- Endpoint: `/api/user/settings`
- Method: `GET`
- Authentication: `user`
- Tables used: `user_settings`
- Request body: none
- Example request:

```text
GET /api/user/settings
```

- Validation rules:
  - Current user required.
  - Create default settings if missing.
- Response body:

```json
{
  "ok": true,
  "data": {
    "settings": {
      "defaultTimezone": "Asia/Kolkata",
      "defaultLanguage": "English",
      "defaultTone": "Helpful",
      "defaultGeminiModel": "gemini-2.5-flash",
      "dailyScheduleTime": "09:00:00",
      "emailNotifications": true,
      "defaultMinSeoScore": 70
    }
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "SETTINGS_LOAD_FAILED",
    "message": "Unable to load settings.",
    "retryable": true,
    "correlationId": "req_settings_get_001"
  }
}
```

### 18.2 Update User Settings

- Endpoint: `/api/user/settings`
- Method: `PATCH`
- Authentication: `user`
- Tables used: `user_settings`
- Request body:

```json
{
  "defaultTimezone": "Asia/Kolkata",
  "defaultLanguage": "English",
  "defaultTone": "Friendly",
  "defaultGeminiModel": "gemini-2.5-flash",
  "dailyScheduleTime": "09:00:00",
  "emailNotifications": true,
  "jobFailureNotifications": true,
  "autoRetryEnabled": true,
  "defaultMinSeoScore": 75,
  "adsCheckRequired": true
}
```

- Validation rules:
  - Timezone must be valid IANA timezone.
  - `dailyScheduleTime` must be valid SQL time.
  - `defaultMinSeoScore` 0 to 100.
  - Only whitelisted settings can be updated.
- Response body:

```json
{
  "ok": true,
  "data": {
    "settings": {
      "defaultTimezone": "Asia/Kolkata",
      "defaultTone": "Friendly",
      "defaultMinSeoScore": 75
    }
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "INVALID_TIMEZONE",
    "message": "Timezone must be a valid IANA timezone.",
    "retryable": false,
    "correlationId": "req_settings_patch_001"
  }
}
```

## 19. Admin Management APIs

### 19.1 Admin Stats

- Endpoint: `/api/admin/stats`
- Method: `GET`
- Authentication: `admin`
- Tables used: `users`, `projects`, `automation_orders`, `publishing_jobs`, `error_logs`
- Request body: none
- Example request:

```text
GET /api/admin/stats?from=2026-05-01&to=2026-05-25
```

- Validation rules:
  - Current user must have `role = admin`.
  - Date range max 365 days.
- Response body:

```json
{
  "ok": true,
  "data": {
    "stats": {
      "totalUsers": 120,
      "activeProjects": 64,
      "activeOrders": 58,
      "jobsToday": 58,
      "failedJobsToday": 4,
      "successRate": 93.1
    }
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "Admin access is required.",
    "retryable": false,
    "correlationId": "req_admin_stats_001"
  }
}
```

### 19.2 Admin List Jobs

- Endpoint: `/api/admin/jobs`
- Method: `GET`
- Authentication: `admin`
- Tables used: `publishing_jobs`, `projects`, `users`, `error_logs`
- Request body: none
- Example request:

```text
GET /api/admin/jobs?status=failed&provider=pinterest&page=1&pageSize=50
```

- Validation rules:
  - Admin required.
  - `pageSize` max 100.
  - Optional filters must be valid enums.
- Response body:

```json
{
  "ok": true,
  "data": {
    "items": [
      {
        "id": "job_001",
        "userEmail": "creator@example.com",
        "projectName": "Home Decor Blog",
        "status": "failed",
        "failureCode": "PINTEREST_PIN_FAILED"
      }
    ]
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "ADMIN_JOB_LIST_FAILED",
    "message": "Unable to load admin job list.",
    "retryable": true,
    "correlationId": "req_admin_jobs_001"
  }
}
```

### 19.3 Admin List Errors

- Endpoint: `/api/admin/errors`
- Method: `GET`
- Authentication: `admin`
- Tables used: `error_logs`, `users`, `projects`, `publishing_jobs`
- Request body: none
- Example request:

```text
GET /api/admin/errors?severity=error&provider=gemini&resolved=false
```

- Validation rules:
  - Admin required.
  - Sensitive metadata must be redacted in response.
- Response body:

```json
{
  "ok": true,
  "data": {
    "items": [
      {
        "id": "err_001",
        "provider": "gemini",
        "errorCode": "GEMINI_QUOTA_EXCEEDED",
        "severity": "warning",
        "createdAt": "2026-05-25T03:32:00.000Z"
      }
    ]
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "ADMIN_ERROR_LIST_FAILED",
    "message": "Unable to load error logs.",
    "retryable": true,
    "correlationId": "req_admin_errors_001"
  }
}
```

### 19.4 Admin Pause Project

- Endpoint: `/api/admin/projects/[projectId]/pause`
- Method: `PATCH`
- Authentication: `admin`
- Tables used: `projects`, `automation_orders`, `error_logs`
- Request body:

```json
{
  "reason": "Repeated provider policy failures"
}
```

- Validation rules:
  - Admin required.
  - `reason` required, max 500 characters.
  - Pause related active automation orders.
- Response body:

```json
{
  "ok": true,
  "data": {
    "projectId": "proj_001",
    "automationStatus": "paused",
    "pausedOrders": 1
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "ADMIN_PROJECT_PAUSE_FAILED",
    "message": "Unable to pause project.",
    "retryable": true,
    "correlationId": "req_admin_pause_001"
  }
}
```

### 19.5 Admin Retry Job

- Endpoint: `/api/admin/jobs/[jobId]/retry`
- Method: `POST`
- Authentication: `admin`
- Tables used: `publishing_jobs`, `posts`, `pinterest_pins`, `error_logs`
- Request body:

```json
{
  "retryFromStep": "publish_blogger",
  "force": true,
  "reason": "Provider outage resolved"
}
```

- Validation rules:
  - Admin required.
  - `reason` required for forced retry.
  - Must still enforce duplicate-safe Blogger/Pin logic.
- Response body:

```json
{
  "ok": true,
  "data": {
    "jobId": "job_001",
    "status": "queued",
    "retryCount": 3
  }
}
```

- Success response: `202 Accepted`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "ADMIN_RETRY_FAILED",
    "message": "Unable to retry job.",
    "retryable": true,
    "correlationId": "req_admin_retry_001"
  }
}
```

## Cron API

### Daily 9 AM IST Cron

- Endpoint: `/api/cron/daily-post`
- Method: `GET`
- Authentication: `cron`
- Tables used: `automation_orders`, `publishing_jobs`, `projects`, `publishing_accounts`, `posts`, `seo_metadata`, `blog_images`, `pinterest_pins`, `ai_generation_logs`, `error_logs`
- Request body: none
- Example request:

```text
GET /api/cron/daily-post
Authorization: Bearer ${CRON_SECRET}
```

- Validation rules:
  - Valid cron secret required.
  - Fetch active automation orders due for `09:00:00` in `Asia/Kolkata`.
  - Create one job per `automation_order_id + run_date_ist`.
  - Skip duplicate, completed, locked, or paused jobs.
- Response body:

```json
{
  "ok": true,
  "data": {
    "processed": 12,
    "queued": 12,
    "skipped": 0,
    "runDateIst": "2026-05-25"
  }
}
```

- Success response: `200 OK`
- Error response:

```json
{
  "ok": false,
  "error": {
    "code": "CRON_UNAUTHORIZED",
    "message": "Invalid cron secret.",
    "retryable": false,
    "correlationId": "req_cron_001"
  }
}
```

## Middleware Plan

## Auth Middleware

Purpose:

- Protect user and admin routes.
- Attach `currentUser` to request context.
- Ensure Prisma queries are scoped by `user_id`.

Implementation:

```ts
export async function requireUser(req: Request) {
  const session = await getSupabaseSession(req);
  if (!session?.user) throw new AppError("UNAUTHENTICATED", 401);

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user || user.accountStatus !== "active") {
    throw new AppError("FORBIDDEN", 403);
  }

  return user;
}
```

Admin guard:

```ts
export async function requireAdmin(req: Request) {
  const user = await requireUser(req);
  if (user.role !== "admin") throw new AppError("FORBIDDEN", 403);
  return user;
}
```

Cron guard:

```ts
export function requireCronSecret(req: Request) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (token !== process.env.CRON_SECRET) {
    throw new AppError("CRON_UNAUTHORIZED", 401);
  }
}
```

## Rate Limiting Middleware

Purpose:

- Prevent abuse and protect provider quotas.

Recommended route groups:

| Route group | Key | Suggested limit |
| --- | --- | --- |
| Auth login | IP + email | 5 attempts per 15 minutes |
| Gemini generation | user + Gemini account | 20 manual requests per day |
| Blogger publish | user + Blogger account | 10 manual publishes per hour |
| Pinterest create Pin | user + Pinterest account | 20 manual Pins per hour |
| Retry job | user + job | 3 retries per hour |
| Admin export/list heavy routes | admin user | 60 requests per minute |

Implementation options:

- MVP: PostgreSQL-backed counters.
- Scale: Upstash Redis or Vercel KV.

Error example:

```json
{
  "ok": false,
  "error": {
    "code": "RATE_LIMITED",
    "message": "Too many requests. Try again later.",
    "retryable": true,
    "correlationId": "req_rate_001"
  }
}
```

## Input Validation Middleware

Purpose:

- Ensure all JSON bodies, query params, and path params are valid before service logic.

Implementation:

```ts
export function validateBody<T>(schema: z.ZodSchema<T>, body: unknown): T {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new AppError("VALIDATION_ERROR", 400, parsed.error.flatten());
  }
  return parsed.data;
}
```

Validation rules:

- Validate UUID/path IDs.
- Validate enum fields.
- Validate URL fields as HTTPS where required.
- Validate `scheduleTime` as `HH:mm:ss`.
- Validate `timezone` against IANA timezone list.
- Validate generated AI JSON with strict schemas.

## API Key Protection Middleware

Purpose:

- Keep Gemini API keys and OAuth tokens safe.
- Protect internal cron/admin operations.

Rules:

- Store Gemini API keys as encrypted text in `publishing_accounts.encrypted_api_key`.
- Store Blogger/Pinterest OAuth tokens encrypted.
- Decrypt only inside server-side provider adapters.
- Never send keys/tokens to client components.
- Never log request headers with authorization values.
- Redact secrets from provider errors before storing `error_logs`.
- Protect `/api/cron/daily-post` with `CRON_SECRET`.
- Use `SUPABASE_SERVICE_ROLE_KEY` only in server-only modules.

Provider secret access pattern:

```ts
export async function getDecryptedProviderCredential(accountId: string, userId: string) {
  const account = await prisma.publishingAccount.findFirst({
    where: { id: accountId, userId },
  });
  if (!account) throw new AppError("ACCOUNT_NOT_FOUND", 404);
  return decrypt(account.encryptedApiKey ?? account.encryptedAccessToken);
}
```

## Error Handling Middleware

Purpose:

- Return safe API errors and save structured logs.

Implementation:

```ts
export async function apiHandler(handler: RouteHandler) {
  try {
    return await handler();
  } catch (error) {
    const normalized = normalizeError(error);
    await writeErrorLog(normalized);
    return Response.json(
      {
        ok: false,
        error: {
          code: normalized.code,
          message: normalized.publicMessage,
          retryable: normalized.retryable,
          correlationId: normalized.correlationId,
        },
      },
      { status: normalized.statusCode }
    );
  }
}
```

Error mapping:

| Provider/status | App error code | Retryable |
| --- | --- | --- |
| Gemini `429` | `GEMINI_QUOTA_EXCEEDED` | true |
| Gemini malformed output | `GEMINI_OUTPUT_INVALID` | true |
| Blogger `401` after refresh fails | `BLOGGER_TOKEN_EXPIRED` | false |
| Blogger `403` | `BLOGGER_PERMISSION_DENIED` | false |
| Blogger `429` | `BLOGGER_RATE_LIMITED` | true |
| Pinterest `401` after refresh fails | `PINTEREST_TOKEN_EXPIRED` | false |
| Pinterest invalid board | `PINTEREST_BOARD_INVALID` | false |
| Pinterest invalid image URL | `IMAGE_URL_NOT_PUBLIC` | false |
| Provider `5xx` | `PROVIDER_UNAVAILABLE` | true |

## Service Layer Modules

```text
lib/services/auth.service.ts
lib/services/project.service.ts
lib/services/automation-order.service.ts
lib/services/gemini.service.ts
lib/services/blogger.service.ts
lib/services/pinterest.service.ts
lib/services/publishing-job.service.ts
lib/services/ads-readiness.service.ts
lib/services/analytics.service.ts
lib/services/admin.service.ts
```

## Provider Adapter Modules

```text
lib/providers/gemini.provider.ts
lib/providers/blogger.provider.ts
lib/providers/pinterest.provider.ts
lib/providers/oauth.provider.ts
```

## Route Handler Folder Structure

```text
app/api/
  auth/
    signup/route.ts
    login/route.ts
    logout/route.ts
    session/route.ts
  projects/
    route.ts
    [projectId]/route.ts
  automation-orders/
    route.ts
    [orderId]/route.ts
    [orderId]/run-test/route.ts
  ai/
    topics/generate/route.ts
    blogs/generate/route.ts
    seo/generate/route.ts
    images/prompt/route.ts
  images/
    [imageId]/route.ts
  integrations/
    blogger/
      oauth/start/route.ts
      oauth/callback/route.ts
      blogs/route.ts
      disconnect/route.ts
    pinterest/
      oauth/start/route.ts
      oauth/callback/route.ts
      boards/route.ts
      boards/select/route.ts
      disconnect/route.ts
  blogger/
    posts/publish/route.ts
  pinterest/
    pins/create/route.ts
  publishing/
    jobs/route.ts
    jobs/[jobId]/route.ts
    jobs/[jobId]/retry/route.ts
  ads-readiness/
    [projectId]/route.ts
  analytics/
    summary/route.ts
    snapshots/route.ts
  user/
    settings/route.ts
  admin/
    stats/route.ts
    jobs/route.ts
    errors/route.ts
    projects/[projectId]/pause/route.ts
    jobs/[jobId]/retry/route.ts
  cron/
    daily-post/route.ts
```

## References

- Next.js Route Handlers: https://nextjs.org/docs/app/getting-started/route-handlers
- Gemini API generate content: https://ai.google.dev/gemini-api/docs/text-generation
- Gemini API rate limits: https://ai.google.dev/gemini-api/docs/rate-limits
- Blogger API usage and OAuth: https://developers.google.com/blogger/docs/3.0/using
- Blogger Posts insert: https://developers.google.com/blogger/docs/3.0/reference/posts/insert
- Pinterest content API: https://developer.pinterest.com/docs/content/
- Vercel Cron Jobs: https://vercel.com/docs/cron-jobs

# Supabase PostgreSQL Database Schema: PinBlog AI Automator

## Overview

This schema is designed for PinBlog AI Automator using Supabase PostgreSQL and Prisma. It supports user projects, Gemini configuration, Blogger publishing, Pinterest board/pin automation, daily 9:00 AM IST automation orders, SEO metadata, generated images, job logs, error logs, ads readiness checks, and analytics snapshots.

Full runnable SQL is available in:

- `pinblog_ai_automator_schema.sql`

## Design Conventions

- Primary keys use `uuid` with `gen_random_uuid()`, except `users.id`, which maps to `auth.users.id`.
- User-owned tables include `user_id` for authorization and RLS.
- All business tables include `created_at` and `updated_at`.
- `updated_at` is maintained by a shared trigger function.
- Secrets such as Gemini API keys and OAuth tokens are stored as encrypted text.
- Platform IDs are stored separately from internal UUIDs:
  - `blogger_post_id`
  - `blogger_post_url`
  - `pinterest_board_id`
  - `pinterest_pin_id`
  - `pinterest_pin_url`
- User-facing schedule is stored as `schedule_time = 09:00:00` and `timezone = Asia/Kolkata`.

## Enum Types

Recommended PostgreSQL enum types:

- `user_role`: `user`, `admin`, `support`
- `account_status`: `active`, `suspended`, `deleted`
- `project_status`: `draft`, `active`, `paused`, `archived`
- `automation_status`: `draft`, `active`, `paused`, `disabled`, `needs_setup`, `archived`
- `publishing_provider`: `gemini`, `blogger`, `pinterest`
- `connection_status`: `connected`, `needs_reconnect`, `revoked`, `invalid`, `disabled`
- `run_frequency`: `daily`
- `topic_mode`: `ai_generated`, `topic_queue`, `keyword_list`, `manual`
- `content_length`: `short`, `medium`, `long`
- `post_status`: `draft`, `generated`, `seo_failed`, `ready`, `publishing`, `published`, `failed`, `archived`
- `seo_status`: `not_checked`, `needs_improvement`, `publish_ready`, `failed`
- `image_status`: `pending`, `prompt_ready`, `generating`, `ready`, `failed`, `skipped`
- `pin_status`: `draft`, `ready`, `creating`, `created`, `failed`
- `job_status`: `queued`, `running`, `completed`, `failed`, `retry_scheduled`, `skipped`, `cancelled`
- `job_type`: `daily_cron`, `manual_run`, `retry`
- `generation_status`: `pending`, `running`, `completed`, `failed`
- `generation_request_type`: `topic`, `blog_post`, `seo_metadata`, `image_prompt`, `image_generation`, `pinterest_assets`
- `error_severity`: `info`, `warning`, `error`, `critical`
- `ads_status`: `not_started`, `in_progress`, `passed`, `needs_review`, `failed`, `not_applicable`
- `analytics_source`: `blogger`, `pinterest`, `adsense`, `manual`, `combined`

## 1. users

Purpose:

- Stores public app profile data for Supabase Auth users.
- `users.id` references `auth.users.id`.

Primary key:

- `id`

Foreign keys:

- `id -> auth.users(id)`

Important columns:

- `email`, `full_name`, `role`, `account_status`, `last_login_at`

Indexes:

- Unique index on `email`
- `role, account_status`

Relationships:

- One user has many projects, publishing accounts, automation orders, posts, jobs, logs, settings, and analytics snapshots.

Sample SQL:

```sql
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email citext not null unique,
  full_name text,
  avatar_url text,
  role public.user_role not null default 'user',
  account_status public.account_status not null default 'active',
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_users_role_status on public.users (role, account_status);
```

## 2. projects

Purpose:

- Represents one blog automation workspace.
- Stores niche, audience, language, tone, ads status, and default daily schedule.

Primary key:

- `id`

Foreign keys:

- `user_id -> users(id)`

Important columns:

- `niche`, `target_audience`, `language`, `tone`, `schedule_time`, `timezone`, `automation_status`, `ads_status`

Indexes:

- `user_id, status`
- `user_id, automation_status`
- `ads_status`
- Unique `user_id, slug`

Relationships:

- One project has many automation orders, posts, jobs, Pinterest pins, checklists, and analytics snapshots.

Sample SQL:

```sql
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  niche text not null,
  target_audience text not null,
  language text not null default 'English',
  tone text not null default 'Helpful',
  default_keywords text[] not null default array[]::text[],
  excluded_topics text[] not null default array[]::text[],
  status public.project_status not null default 'draft',
  automation_status public.automation_status not null default 'draft',
  ads_status public.ads_status not null default 'not_started',
  schedule_time time not null default '09:00:00',
  timezone text not null default 'Asia/Kolkata',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, slug)
);

create index idx_projects_user_status on public.projects (user_id, status);
create index idx_projects_user_automation on public.projects (user_id, automation_status);
create index idx_projects_ads_status on public.projects (ads_status);
```

## 3. automation_orders

Purpose:

- Defines the daily automation configuration for a project.
- Connects Gemini, Blogger, Pinterest, selected Blogger blog, and selected Pinterest board.

Primary key:

- `id`

Foreign keys:

- `user_id -> users(id)`
- `project_id -> projects(id)`
- `gemini_account_id -> publishing_accounts(id)`
- `blogger_account_id -> publishing_accounts(id)`
- `pinterest_account_id -> publishing_accounts(id)`
- `pinterest_board_row_id -> pinterest_boards(id)`

Important columns:

- `automation_status`, `schedule_time`, `timezone`, `blogger_blog_id`, `pinterest_board_id`, `gemini_model`, `auto_publish`, `draft_mode`, `last_run_at`, `next_run_at`

Indexes:

- `automation_status, timezone, schedule_time, next_run_at`
- `project_id, automation_status`
- `pinterest_board_id`

Relationships:

- One automation order creates many publishing jobs and many posts over time.
- Each order points to one Gemini account, one Blogger account, one Pinterest account, and one selected Pinterest board.

Sample SQL:

```sql
create table public.automation_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null default 'Daily 9 AM automation',
  automation_status public.automation_status not null default 'active',
  run_frequency public.run_frequency not null default 'daily',
  schedule_time time not null default '09:00:00',
  timezone text not null default 'Asia/Kolkata',
  topic_mode public.topic_mode not null default 'ai_generated',
  topic_seed text,
  keyword_list text[] not null default array[]::text[],
  niche_override text,
  target_audience_override text,
  language text not null default 'English',
  tone text not null default 'Helpful',
  content_length public.content_length not null default 'medium',
  min_seo_score integer not null default 70 check (min_seo_score between 0 and 100),
  gemini_model text not null default 'gemini-2.5-flash',
  gemini_account_id uuid not null references public.publishing_accounts(id) on delete restrict,
  blogger_account_id uuid not null references public.publishing_accounts(id) on delete restrict,
  pinterest_account_id uuid not null references public.publishing_accounts(id) on delete restrict,
  blogger_blog_id text not null,
  pinterest_board_row_id uuid references public.pinterest_boards(id) on delete set null,
  pinterest_board_id text not null,
  auto_publish boolean not null default false,
  draft_mode boolean not null default true,
  last_run_at timestamptz,
  next_run_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_automation_orders_due on public.automation_orders (automation_status, timezone, schedule_time, next_run_at);
create index idx_automation_orders_project_status on public.automation_orders (project_id, automation_status);
create index idx_automation_orders_board_id on public.automation_orders (pinterest_board_id);
```

## 4. posts

Purpose:

- Stores generated blog content and Blogger publishing result.

Primary key:

- `id`

Foreign keys:

- `user_id -> users(id)`
- `project_id -> projects(id)`
- `automation_order_id -> automation_orders(id)`
- `publishing_job_id -> publishing_jobs(id)`
- `blogger_account_id -> publishing_accounts(id)`

Important columns:

- `title`, `slug`, `topic`, `article_html`, `blogger_labels`, `status`, `blogger_post_id`, `blogger_post_url`, `published_at`

Indexes:

- `user_id, created_at desc`
- `project_id, status, created_at desc`
- `blogger_post_id`
- `blogger_post_url`
- `published_at desc`
- Unique `project_id, slug`
- Unique `publishing_job_id`

Relationships:

- One post has one SEO metadata row.
- One post can have many blog image rows.
- One post can have one or more Pinterest pin rows.

Sample SQL:

```sql
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  automation_order_id uuid references public.automation_orders(id) on delete set null,
  publishing_job_id uuid unique references public.publishing_jobs(id) on delete set null,
  title text not null,
  slug text not null,
  topic text not null,
  excerpt text,
  focus_keyword text,
  secondary_keywords text[] not null default array[]::text[],
  language text not null default 'English',
  tone text not null default 'Helpful',
  article_html text not null,
  article_markdown text,
  blogger_labels text[] not null default array[]::text[],
  content_hash text,
  status public.post_status not null default 'draft',
  blogger_account_id uuid references public.publishing_accounts(id) on delete set null,
  blogger_blog_id text,
  blogger_post_id text,
  blogger_post_url text,
  scheduled_for timestamptz,
  published_at timestamptz,
  raw_ai_output jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, slug)
);

create index idx_posts_project_status_created on public.posts (project_id, status, created_at desc);
create index idx_posts_blogger_post_id on public.posts (blogger_post_id);
create index idx_posts_blogger_post_url on public.posts (blogger_post_url);
create index idx_posts_published_at on public.posts (published_at desc);
```

## 5. seo_metadata

Purpose:

- Stores SEO title, meta description, score, checklist results, and improvement suggestions for a post.

Primary key:

- `id`

Foreign keys:

- `user_id -> users(id)`
- `post_id -> posts(id)`

Important columns:

- `seo_title`, `meta_description`, `focus_keyword`, `seo_score`, `readability_score`, `status`

Indexes:

- `user_id, seo_score`
- `status`
- Unique `post_id`

Relationships:

- One post has one SEO metadata record.

Sample SQL:

```sql
create table public.seo_metadata (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  post_id uuid not null unique references public.posts(id) on delete cascade,
  seo_title text not null,
  meta_description text not null,
  canonical_url text,
  focus_keyword text,
  keyword_density numeric(5,2),
  seo_score integer not null default 0 check (seo_score between 0 and 100),
  readability_score integer check (readability_score between 0 and 100),
  word_count integer not null default 0 check (word_count >= 0),
  heading_summary jsonb not null default '{}'::jsonb,
  passed_checks jsonb not null default '[]'::jsonb,
  failed_checks jsonb not null default '[]'::jsonb,
  suggestions jsonb not null default '[]'::jsonb,
  status public.seo_status not null default 'not_checked',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_seo_metadata_user_score on public.seo_metadata (user_id, seo_score);
create index idx_seo_metadata_status on public.seo_metadata (status);
```

## 6. blog_images

Purpose:

- Stores image prompts, generated image URLs, Blogger image URLs, Pinterest image URLs, and alt text.

Primary key:

- `id`

Foreign keys:

- `user_id -> users(id)`
- `post_id -> posts(id)`
- `publishing_job_id -> publishing_jobs(id)`

Important columns:

- `prompt`, `alt_text`, `blog_image_url`, `pinterest_image_url`, `status`

Indexes:

- `post_id, status`
- `user_id, created_at desc`

Relationships:

- A post can have multiple image records if future versions support multiple image variants.
- The MVP can use one image row per post containing both `blog_image_url` and `pinterest_image_url`.

Sample SQL:

```sql
create table public.blog_images (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  publishing_job_id uuid references public.publishing_jobs(id) on delete set null,
  prompt text not null,
  negative_prompt text,
  alt_text text not null,
  provider text not null default 'gemini',
  blog_image_url text,
  pinterest_image_url text,
  storage_path text,
  width integer check (width is null or width > 0),
  height integer check (height is null or height > 0),
  mime_type text,
  status public.image_status not null default 'pending',
  generation_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_blog_images_post_status on public.blog_images (post_id, status);
create index idx_blog_images_user_created on public.blog_images (user_id, created_at desc);
```

## 7. pinterest_boards

Purpose:

- Caches Pinterest boards available to a connected Pinterest account.
- Stores the selected board ID used for Pin creation.

Primary key:

- `id`

Foreign keys:

- `user_id -> users(id)`
- `pinterest_account_id -> publishing_accounts(id)`

Important columns:

- `pinterest_board_id`, `name`, `url`, `owner_username`, `is_selected`, `last_synced_at`

Indexes:

- `user_id, pinterest_account_id`
- `pinterest_board_id`
- Unique `pinterest_account_id, pinterest_board_id`

Relationships:

- One Pinterest account has many boards.
- Automation orders and pins can reference selected board rows.

Sample SQL:

```sql
create table public.pinterest_boards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  pinterest_account_id uuid not null references public.publishing_accounts(id) on delete cascade,
  pinterest_board_id text not null,
  name text not null,
  description text,
  url text,
  privacy text,
  owner_username text,
  is_selected boolean not null default false,
  board_metadata jsonb not null default '{}'::jsonb,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (pinterest_account_id, pinterest_board_id)
);

create index idx_pinterest_boards_user_account on public.pinterest_boards (user_id, pinterest_account_id);
create index idx_pinterest_boards_external_id on public.pinterest_boards (pinterest_board_id);
```

## 8. pinterest_pins

Purpose:

- Stores Pinterest Pin payload and API response metadata.
- Links a Pin to the published Blogger post URL.

Primary key:

- `id`

Foreign keys:

- `user_id -> users(id)`
- `project_id -> projects(id)`
- `post_id -> posts(id)`
- `publishing_job_id -> publishing_jobs(id)`
- `pinterest_account_id -> publishing_accounts(id)`
- `pinterest_board_row_id -> pinterest_boards(id)`

Important columns:

- `pinterest_pin_id`, `pinterest_pin_url`, `pinterest_board_id`, `destination_url`, `pinterest_image_url`, `status`, `published_at`

Indexes:

- `post_id, status`
- `user_id, created_at desc`
- `pinterest_board_id`
- Unique partial index on `pinterest_pin_id`
- `destination_url`

Relationships:

- One post can have one MVP Pin or multiple future Pin variants.
- `destination_url` must match the post's `blogger_post_url`.

Sample SQL:

```sql
create table public.pinterest_pins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  publishing_job_id uuid unique references public.publishing_jobs(id) on delete set null,
  pinterest_account_id uuid references public.publishing_accounts(id) on delete set null,
  pinterest_board_row_id uuid references public.pinterest_boards(id) on delete set null,
  pinterest_board_id text not null,
  pinterest_pin_id text,
  pinterest_pin_url text,
  title text not null,
  description text not null,
  hashtags text[] not null default array[]::text[],
  destination_url text not null,
  blog_image_url text,
  pinterest_image_url text not null,
  media_source jsonb not null default '{}'::jsonb,
  status public.pin_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_pinterest_pins_post_status on public.pinterest_pins (post_id, status);
create index idx_pinterest_pins_board_id on public.pinterest_pins (pinterest_board_id);
create unique index idx_pinterest_pins_external_unique on public.pinterest_pins (pinterest_pin_id) where pinterest_pin_id is not null;
```

## 9. publishing_accounts

Purpose:

- Stores connected Gemini, Blogger, and Pinterest account metadata.
- Stores encrypted credentials/tokens.

Primary key:

- `id`

Foreign keys:

- `user_id -> users(id)`

Important columns:

- `provider`, `encrypted_api_key`, `encrypted_access_token`, `encrypted_refresh_token`, `blogger_blog_id`, `connection_status`, `last_validated_at`

Indexes:

- `user_id, provider, connection_status`
- `provider, external_account_id`

Relationships:

- One user has many publishing accounts.
- Automation orders reference one Gemini, one Blogger, and one Pinterest account.
- Pinterest boards belong to a Pinterest publishing account.

Sample SQL:

```sql
create table public.publishing_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  provider public.publishing_provider not null,
  account_label text,
  external_account_id text,
  external_account_name text,
  external_account_email citext,
  encrypted_api_key text,
  encrypted_access_token text,
  encrypted_refresh_token text,
  token_expires_at timestamptz,
  scopes text[] not null default array[]::text[],
  blogger_blog_id text,
  blogger_blog_url text,
  connection_status public.connection_status not null default 'connected',
  last_validated_at timestamptz,
  last_error_code text,
  last_error_message text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint publishing_accounts_provider_secret_check check (
    (provider = 'gemini' and encrypted_api_key is not null)
    or (provider in ('blogger', 'pinterest') and encrypted_access_token is not null)
  )
);

create index idx_publishing_accounts_user_provider_status on public.publishing_accounts (user_id, provider, connection_status);
create index idx_publishing_accounts_external on public.publishing_accounts (provider, external_account_id);
```

## 10. publishing_jobs

Purpose:

- Stores each automation execution.
- Guarantees one daily job per automation order per IST date.

Primary key:

- `id`

Foreign keys:

- `user_id -> users(id)`
- `project_id -> projects(id)`
- `automation_order_id -> automation_orders(id)`

Important columns:

- `status`, `current_step`, `run_date_ist`, `schedule_time`, `timezone`, `idempotency_key`, `retry_count`, `next_retry_at`, `locked_at`, `started_at`, `completed_at`, `failed_at`

Indexes:

- `status, next_retry_at`
- `user_id, created_at desc`
- `project_id, created_at desc`
- `current_step`
- Unique `automation_order_id, run_date_ist`
- Unique `idempotency_key`

Relationships:

- One publishing job may produce one post and one Pinterest Pin.
- AI generation logs and error logs can reference a publishing job.

Sample SQL:

```sql
create table public.publishing_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  automation_order_id uuid not null references public.automation_orders(id) on delete cascade,
  job_type public.job_type not null default 'daily_cron',
  status public.job_status not null default 'queued',
  current_step text,
  run_date_ist date not null,
  schedule_time time not null default '09:00:00',
  timezone text not null default 'Asia/Kolkata',
  idempotency_key text not null unique,
  retry_count integer not null default 0 check (retry_count >= 0),
  max_attempts integer not null default 3 check (max_attempts > 0),
  retry_eligible boolean not null default false,
  next_retry_at timestamptz,
  locked_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  failed_at timestamptz,
  failure_code text,
  failure_message text,
  job_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (automation_order_id, run_date_ist)
);

create index idx_jobs_status_retry on public.publishing_jobs (status, next_retry_at);
create index idx_jobs_project_created on public.publishing_jobs (project_id, created_at desc);
```

## 11. ai_generation_logs

Purpose:

- Stores Gemini request metadata, prompt hashes, model names, token usage, status, and sanitized errors.

Primary key:

- `id`

Foreign keys:

- `user_id -> users(id)`
- `project_id -> projects(id)`
- `automation_order_id -> automation_orders(id)`
- `publishing_job_id -> publishing_jobs(id)`
- `post_id -> posts(id)`

Important columns:

- `model_name`, `request_type`, `prompt_version`, `prompt_hash`, `input_tokens`, `output_tokens`, `status`, `error_code`

Indexes:

- `publishing_job_id, request_type, status`
- `project_id, created_at desc`
- `status, error_code`

Relationships:

- A job can have multiple AI logs: topic generation, blog generation, SEO metadata, image prompt, and Pinterest assets.

Sample SQL:

```sql
create table public.ai_generation_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  automation_order_id uuid references public.automation_orders(id) on delete set null,
  publishing_job_id uuid references public.publishing_jobs(id) on delete set null,
  post_id uuid references public.posts(id) on delete set null,
  provider public.publishing_provider not null default 'gemini',
  model_name text not null,
  request_type public.generation_request_type not null,
  prompt_version text not null,
  prompt_hash text not null,
  input_tokens integer check (input_tokens is null or input_tokens >= 0),
  output_tokens integer check (output_tokens is null or output_tokens >= 0),
  total_tokens integer check (total_tokens is null or total_tokens >= 0),
  latency_ms integer check (latency_ms is null or latency_ms >= 0),
  status public.generation_status not null default 'pending',
  error_code text,
  error_message text,
  request_metadata jsonb not null default '{}'::jsonb,
  response_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_ai_logs_job_type_status on public.ai_generation_logs (publishing_job_id, request_type, status);
create index idx_ai_logs_status_error on public.ai_generation_logs (status, error_code);
```

## 12. error_logs

Purpose:

- Stores sanitized operational errors across Gemini, Blogger, Pinterest, cron jobs, retries, and internal services.

Primary key:

- `id`

Foreign keys:

- `user_id -> users(id)`
- `project_id -> projects(id)`
- `automation_order_id -> automation_orders(id)`
- `publishing_job_id -> publishing_jobs(id)`
- `post_id -> posts(id)`

Important columns:

- `provider`, `source`, `error_code`, `error_message`, `status_code`, `severity`, `retryable`, `resolved_at`

Indexes:

- `provider, error_code, created_at desc`
- `publishing_job_id`
- Partial unresolved index on `severity, created_at desc`

Relationships:

- A publishing job can have many error logs.
- Errors may be tied to a user/project/order/post or only a provider/system source.

Sample SQL:

```sql
create table public.error_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  automation_order_id uuid references public.automation_orders(id) on delete set null,
  publishing_job_id uuid references public.publishing_jobs(id) on delete set null,
  post_id uuid references public.posts(id) on delete set null,
  provider public.publishing_provider,
  source text not null,
  error_code text not null,
  error_message text not null,
  status_code integer,
  severity public.error_severity not null default 'error',
  retryable boolean not null default false,
  retry_count integer not null default 0 check (retry_count >= 0),
  resolved_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_error_logs_provider_code_created on public.error_logs (provider, error_code, created_at desc);
create index idx_error_logs_job on public.error_logs (publishing_job_id);
create index idx_error_logs_unresolved on public.error_logs (severity, created_at desc) where resolved_at is null;
```

## 13. ads_readiness_checklist

Purpose:

- Tracks site-level and post-level ads/AdSense readiness.
- Supports manual checks and automated content checks.

Primary key:

- `id`

Foreign keys:

- `user_id -> users(id)`
- `project_id -> projects(id)`
- `post_id -> posts(id)`

Important columns:

- `ads_status`, `has_ads_enabled`, `privacy_policy_url`, `original_content_check`, `prohibited_content_check`, `ad_placement_check`, `invalid_traffic_policy_check`

Indexes:

- `user_id, ads_status`
- Unique site-level checklist per project where `post_id is null`
- Unique post-level checklist per project/post where `post_id is not null`

Relationships:

- One project can have one site-level ads checklist.
- Each post can have one post-level ads checklist.

Sample SQL:

```sql
create table public.ads_readiness_checklist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  post_id uuid references public.posts(id) on delete cascade,
  ads_status public.ads_status not null default 'not_started',
  ads_provider text not null default 'adsense',
  has_ads_enabled boolean not null default false,
  privacy_policy_url text,
  contact_page_url text,
  about_page_url text,
  terms_page_url text,
  original_content_check boolean not null default false,
  prohibited_content_check boolean not null default false,
  navigation_check boolean not null default false,
  mobile_friendly_check boolean not null default false,
  ad_placement_check boolean not null default false,
  invalid_traffic_policy_check boolean not null default false,
  checklist jsonb not null default '{}'::jsonb,
  notes text,
  last_checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_ads_checklist_user_status on public.ads_readiness_checklist (user_id, ads_status);
create unique index idx_ads_checklist_project_site_unique on public.ads_readiness_checklist (project_id) where post_id is null;
create unique index idx_ads_checklist_project_post_unique on public.ads_readiness_checklist (project_id, post_id) where post_id is not null;
```

## 14. analytics_snapshots

Purpose:

- Stores daily or periodic metrics from Blogger, Pinterest, AdSense/manual inputs, or combined analytics.

Primary key:

- `id`

Foreign keys:

- `user_id -> users(id)`
- `project_id -> projects(id)`
- `post_id -> posts(id)`
- `pinterest_pin_row_id -> pinterest_pins(id)`

Important columns:

- `snapshot_date`, `source`, `blogger_page_views`, `pinterest_impressions`, `pinterest_clicks`, `pinterest_saves`, `estimated_revenue`, `ads_rpm`

Indexes:

- `project_id, snapshot_date desc`
- `post_id, snapshot_date desc`
- `pinterest_pin_row_id, snapshot_date desc`
- `source, snapshot_date desc`

Relationships:

- A project can have many analytics snapshots.
- Snapshots can be tied to one post and optionally one Pinterest Pin.

Sample SQL:

```sql
create table public.analytics_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  post_id uuid references public.posts(id) on delete set null,
  pinterest_pin_row_id uuid references public.pinterest_pins(id) on delete set null,
  snapshot_date date not null,
  source public.analytics_source not null default 'manual',
  blogger_page_views integer not null default 0 check (blogger_page_views >= 0),
  pinterest_impressions integer not null default 0 check (pinterest_impressions >= 0),
  pinterest_clicks integer not null default 0 check (pinterest_clicks >= 0),
  pinterest_saves integer not null default 0 check (pinterest_saves >= 0),
  outbound_clicks integer not null default 0 check (outbound_clicks >= 0),
  estimated_revenue numeric(12,4),
  ads_rpm numeric(12,4),
  raw_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_analytics_project_date on public.analytics_snapshots (project_id, snapshot_date desc);
create index idx_analytics_post_date on public.analytics_snapshots (post_id, snapshot_date desc);
create index idx_analytics_pin_date on public.analytics_snapshots (pinterest_pin_row_id, snapshot_date desc);
```

## 15. user_settings

Purpose:

- Stores user-level defaults for timezone, language, model, notifications, and quality thresholds.

Primary key:

- `id`

Foreign keys:

- `user_id -> users(id)`

Important columns:

- `default_timezone`, `default_language`, `default_tone`, `default_gemini_model`, `daily_schedule_time`, `default_min_seo_score`, `ads_check_required`

Indexes:

- Unique `user_id`

Relationships:

- One user has one settings row.

Sample SQL:

```sql
create table public.user_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  default_timezone text not null default 'Asia/Kolkata',
  default_language text not null default 'English',
  default_tone text not null default 'Helpful',
  default_gemini_model text not null default 'gemini-2.5-flash',
  daily_schedule_time time not null default '09:00:00',
  email_notifications boolean not null default true,
  job_failure_notifications boolean not null default true,
  auto_retry_enabled boolean not null default true,
  default_min_seo_score integer not null default 70 check (default_min_seo_score between 0 and 100),
  ads_check_required boolean not null default true,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

## Relationship Summary

- `users` is the owner/root table for all tenant data.
- `user_settings` is one-to-one with `users`.
- `projects` belongs to `users`.
- `publishing_accounts` belongs to `users` and stores Gemini/Blogger/Pinterest credentials.
- `pinterest_boards` belongs to a Pinterest `publishing_accounts` row.
- `automation_orders` belongs to `projects` and references selected Gemini, Blogger, Pinterest, and board records.
- `publishing_jobs` belongs to an `automation_order` and is unique per order per IST date.
- `posts` belongs to `projects` and can reference the job that created it.
- `seo_metadata` is one-to-one with `posts`.
- `blog_images` belongs to `posts`.
- `pinterest_pins` belongs to `posts` and stores the Blogger URL as `destination_url`.
- `ai_generation_logs` and `error_logs` attach to jobs/posts/orders for debugging.
- `ads_readiness_checklist` supports both site-level and post-level readiness states.
- `analytics_snapshots` stores daily metrics by project/post/pin.

## Critical Constraints

- `publishing_jobs (automation_order_id, run_date_ist)` prevents duplicate daily runs.
- `posts (project_id, slug)` prevents duplicate slugs inside a project.
- `pinterest_pins.pinterest_pin_id` has a partial unique index when present.
- `ads_readiness_checklist` has separate partial unique indexes for site-level and post-level checks.
- `automation_orders.schedule_time` stores `09:00:00`; actual Vercel Cron should run at `03:30 UTC`.

## Supabase RLS Recommendation

Enable RLS on all public tables. The runnable SQL includes owner policies based on:

```sql
auth.uid() = user_id
```

For `users`, use:

```sql
auth.uid() = id
```

When using Prisma server-side with a privileged database role, still keep RLS enabled if any table is exposed through Supabase client APIs. Supabase recommends enabling RLS on exposed public-schema tables.

## Notes For Prisma

- Map PostgreSQL enum types to Prisma enums.
- Use `DateTime` for `timestamptz`.
- Use `Json` for `jsonb`.
- Use `String[]` for `text[]`.
- Keep provider credentials as encrypted `String`.
- Prisma migrations may need custom SQL for:
  - enum creation
  - `citext`
  - partial indexes
  - RLS policies
  - trigger function and triggers

## References

- Supabase Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase Auth user data: https://supabase.com/docs/guides/auth/managing-user-data

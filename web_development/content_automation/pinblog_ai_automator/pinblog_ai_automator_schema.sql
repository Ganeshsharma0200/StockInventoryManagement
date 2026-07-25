-- PinBlog AI Automator - Supabase PostgreSQL schema
-- Target: Supabase PostgreSQL + Prisma
-- Notes:
-- 1. public.users.id maps to auth.users.id.
-- 2. Secret values must be encrypted in the application before insert.
-- 3. Vercel Cron runs 09:00 IST as 03:30 UTC; store user-facing time as 09:00 with timezone Asia/Kolkata.

create extension if not exists pgcrypto;
create extension if not exists citext;

create type public.user_role as enum ('user', 'admin', 'support');
create type public.account_status as enum ('active', 'suspended', 'deleted');
create type public.project_status as enum ('draft', 'active', 'paused', 'archived');
create type public.automation_status as enum ('draft', 'active', 'paused', 'disabled', 'needs_setup', 'archived');
create type public.publishing_provider as enum ('gemini', 'blogger', 'pinterest');
create type public.connection_status as enum ('connected', 'needs_reconnect', 'revoked', 'invalid', 'disabled');
create type public.run_frequency as enum ('daily');
create type public.topic_mode as enum ('ai_generated', 'topic_queue', 'keyword_list', 'manual');
create type public.content_length as enum ('short', 'medium', 'long');
create type public.post_status as enum ('draft', 'generated', 'seo_failed', 'ready', 'publishing', 'published', 'failed', 'archived');
create type public.seo_status as enum ('not_checked', 'needs_improvement', 'publish_ready', 'failed');
create type public.image_status as enum ('pending', 'prompt_ready', 'generating', 'ready', 'failed', 'skipped');
create type public.pin_status as enum ('draft', 'ready', 'creating', 'created', 'failed');
create type public.job_status as enum ('queued', 'running', 'completed', 'failed', 'retry_scheduled', 'skipped', 'cancelled');
create type public.job_type as enum ('daily_cron', 'manual_run', 'retry');
create type public.generation_status as enum ('pending', 'running', 'completed', 'failed');
create type public.generation_request_type as enum ('topic', 'blog_post', 'seo_metadata', 'image_prompt', 'image_generation', 'pinterest_assets');
create type public.error_severity as enum ('info', 'warning', 'error', 'critical');
create type public.ads_status as enum ('not_started', 'in_progress', 'passed', 'needs_review', 'failed', 'not_applicable');
create type public.analytics_source as enum ('blogger', 'pinterest', 'adsense', 'manual', 'combined');

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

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

-- Indexes
create index idx_users_role_status on public.users (role, account_status);

create index idx_projects_user_status on public.projects (user_id, status);
create index idx_projects_user_automation on public.projects (user_id, automation_status);
create index idx_projects_ads_status on public.projects (ads_status);

create index idx_publishing_accounts_user_provider_status on public.publishing_accounts (user_id, provider, connection_status);
create index idx_publishing_accounts_external on public.publishing_accounts (provider, external_account_id);

create index idx_pinterest_boards_user_account on public.pinterest_boards (user_id, pinterest_account_id);
create index idx_pinterest_boards_external_id on public.pinterest_boards (pinterest_board_id);

create index idx_automation_orders_due on public.automation_orders (automation_status, timezone, schedule_time, next_run_at);
create index idx_automation_orders_project_status on public.automation_orders (project_id, automation_status);
create index idx_automation_orders_board_id on public.automation_orders (pinterest_board_id);

create index idx_jobs_status_retry on public.publishing_jobs (status, next_retry_at);
create index idx_jobs_user_created on public.publishing_jobs (user_id, created_at desc);
create index idx_jobs_project_created on public.publishing_jobs (project_id, created_at desc);
create index idx_jobs_current_step on public.publishing_jobs (current_step);

create index idx_posts_user_created on public.posts (user_id, created_at desc);
create index idx_posts_project_status_created on public.posts (project_id, status, created_at desc);
create index idx_posts_blogger_post_id on public.posts (blogger_post_id);
create index idx_posts_blogger_post_url on public.posts (blogger_post_url);
create index idx_posts_published_at on public.posts (published_at desc);

create index idx_seo_metadata_user_score on public.seo_metadata (user_id, seo_score);
create index idx_seo_metadata_status on public.seo_metadata (status);

create index idx_blog_images_post_status on public.blog_images (post_id, status);
create index idx_blog_images_user_created on public.blog_images (user_id, created_at desc);

create index idx_pinterest_pins_post_status on public.pinterest_pins (post_id, status);
create index idx_pinterest_pins_user_created on public.pinterest_pins (user_id, created_at desc);
create index idx_pinterest_pins_board_id on public.pinterest_pins (pinterest_board_id);
create unique index idx_pinterest_pins_external_unique on public.pinterest_pins (pinterest_pin_id) where pinterest_pin_id is not null;
create index idx_pinterest_pins_destination_url on public.pinterest_pins (destination_url);

create index idx_ai_logs_job_type_status on public.ai_generation_logs (publishing_job_id, request_type, status);
create index idx_ai_logs_project_created on public.ai_generation_logs (project_id, created_at desc);
create index idx_ai_logs_status_error on public.ai_generation_logs (status, error_code);

create index idx_error_logs_provider_code_created on public.error_logs (provider, error_code, created_at desc);
create index idx_error_logs_job on public.error_logs (publishing_job_id);
create index idx_error_logs_unresolved on public.error_logs (severity, created_at desc) where resolved_at is null;

create index idx_ads_checklist_user_status on public.ads_readiness_checklist (user_id, ads_status);
create unique index idx_ads_checklist_project_site_unique on public.ads_readiness_checklist (project_id) where post_id is null;
create unique index idx_ads_checklist_project_post_unique on public.ads_readiness_checklist (project_id, post_id) where post_id is not null;

create index idx_analytics_project_date on public.analytics_snapshots (project_id, snapshot_date desc);
create index idx_analytics_post_date on public.analytics_snapshots (post_id, snapshot_date desc);
create index idx_analytics_pin_date on public.analytics_snapshots (pinterest_pin_row_id, snapshot_date desc);
create index idx_analytics_source_date on public.analytics_snapshots (source, snapshot_date desc);

-- updated_at triggers
create trigger set_users_updated_at before update on public.users for each row execute function public.set_updated_at();
create trigger set_user_settings_updated_at before update on public.user_settings for each row execute function public.set_updated_at();
create trigger set_publishing_accounts_updated_at before update on public.publishing_accounts for each row execute function public.set_updated_at();
create trigger set_projects_updated_at before update on public.projects for each row execute function public.set_updated_at();
create trigger set_pinterest_boards_updated_at before update on public.pinterest_boards for each row execute function public.set_updated_at();
create trigger set_automation_orders_updated_at before update on public.automation_orders for each row execute function public.set_updated_at();
create trigger set_publishing_jobs_updated_at before update on public.publishing_jobs for each row execute function public.set_updated_at();
create trigger set_posts_updated_at before update on public.posts for each row execute function public.set_updated_at();
create trigger set_seo_metadata_updated_at before update on public.seo_metadata for each row execute function public.set_updated_at();
create trigger set_blog_images_updated_at before update on public.blog_images for each row execute function public.set_updated_at();
create trigger set_pinterest_pins_updated_at before update on public.pinterest_pins for each row execute function public.set_updated_at();
create trigger set_ai_generation_logs_updated_at before update on public.ai_generation_logs for each row execute function public.set_updated_at();
create trigger set_error_logs_updated_at before update on public.error_logs for each row execute function public.set_updated_at();
create trigger set_ads_readiness_checklist_updated_at before update on public.ads_readiness_checklist for each row execute function public.set_updated_at();
create trigger set_analytics_snapshots_updated_at before update on public.analytics_snapshots for each row execute function public.set_updated_at();

-- Basic Row Level Security policies for direct Supabase access.
-- Server-side Prisma can still use a privileged database role if desired.
alter table public.users enable row level security;
alter table public.user_settings enable row level security;
alter table public.projects enable row level security;
alter table public.automation_orders enable row level security;
alter table public.posts enable row level security;
alter table public.seo_metadata enable row level security;
alter table public.blog_images enable row level security;
alter table public.pinterest_boards enable row level security;
alter table public.pinterest_pins enable row level security;
alter table public.publishing_accounts enable row level security;
alter table public.publishing_jobs enable row level security;
alter table public.ai_generation_logs enable row level security;
alter table public.error_logs enable row level security;
alter table public.ads_readiness_checklist enable row level security;
alter table public.analytics_snapshots enable row level security;

create policy users_own_rows on public.users
  for all using (id = auth.uid()) with check (id = auth.uid());

create policy user_settings_own_rows on public.user_settings
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy projects_own_rows on public.projects
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy automation_orders_own_rows on public.automation_orders
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy posts_own_rows on public.posts
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy seo_metadata_own_rows on public.seo_metadata
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy blog_images_own_rows on public.blog_images
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy pinterest_boards_own_rows on public.pinterest_boards
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy pinterest_pins_own_rows on public.pinterest_pins
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy publishing_accounts_own_rows on public.publishing_accounts
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy publishing_jobs_own_rows on public.publishing_jobs
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy ai_generation_logs_own_rows on public.ai_generation_logs
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy error_logs_own_rows on public.error_logs
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy ads_readiness_checklist_own_rows on public.ads_readiness_checklist
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy analytics_snapshots_own_rows on public.analytics_snapshots
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

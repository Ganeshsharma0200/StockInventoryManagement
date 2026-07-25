export interface User {
  id: number;
  name: string;
  email: string;
  avatar_url: string | null;
  plan: 'free' | 'pro' | 'business';
  videos_used_this_month: number;
  created_at: string;
}

export interface Video {
  id: number;
  title: string;
  s3_key: string;
  status: 'uploading' | 'processing' | 'completed' | 'failed';
  duration_seconds: number | null;
  transcript: string | null;
  error_message: string | null;
  shorts: Short[];
  created_at: string;
}

export interface Short {
  id: number;
  video_id: number;
  s3_key: string;
  title: string | null;
  start_time: number;
  end_time: number;
  duration_seconds: number;
  viral_score: number | null;
  caption_style: string | null;
  status: 'processing' | 'completed' | 'failed';
  thumbnail_url: string | null;
  created_at: string;
}

export interface TaskStatus {
  task_id: string;
  status: 'PENDING' | 'STARTED' | 'SUCCESS' | 'FAILURE' | 'RETRY';
  result: unknown;
}

export interface ApiError {
  status: number;
  message: string;
  detail?: string;
}

export interface PlanLimits {
  free: number;
  pro: number;
  business: number;
}

// Synced with backend payment_service.py PLANS
export const PLAN_LIMITS: PlanLimits = {
  free: 10,
  pro: 100,
  business: 999999,
};

export interface Plan {
  id: string;
  name: string;
  price_monthly: number;
  videos_per_month: number;
  features: string[];
}

export interface UsageInfo {
  can_upload: boolean;
  videos_used: number;
  videos_limit: number;
  videos_remaining: number;
  plan: string;
  plan_name: string;
}

export interface CheckoutSession {
  checkout_url: string;
  session_id: string;
}

export type NavItem = {
  label: string;
  href: string;
  icon: string;
};

import { z } from "zod";

export const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(1).max(120)
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const projectSchema = z.object({
  name: z.string().min(2).max(120),
  slug: z.string().min(2).max(140).regex(/^[a-z0-9-]+$/),
  niche: z.string().min(2).max(160),
  targetAudience: z.string().min(2).max(500),
  language: z.string().default("English"),
  tone: z.string().default("Helpful"),
  defaultKeywords: z.array(z.string()).default([]),
  excludedTopics: z.array(z.string()).default([])
});

export const geminiKeySchema = z.object({
  apiKey: z.string().min(10),
  model: z.string().default("gemini-2.5-flash")
});

export const automationOrderSchema = z.object({
  projectId: z.string().uuid(),
  name: z.string().default("Daily 9 AM automation"),
  geminiAccountId: z.string().uuid(),
  bloggerAccountId: z.string().uuid(),
  pinterestAccountId: z.string().uuid(),
  bloggerBlogId: z.string().min(1),
  pinterestBoardRowId: z.string().uuid().optional(),
  pinterestBoardId: z.string().min(1),
  topicSeed: z.string().optional(),
  keywordList: z.array(z.string()).default([]),
  contentLength: z.enum(["SHORT", "MEDIUM", "LONG"]).default("MEDIUM"),
  minSeoScore: z.number().int().min(0).max(100).default(70),
  autoPublish: z.boolean().default(false),
  draftMode: z.boolean().default(true)
});

export const generateBlogSchema = z.object({
  projectId: z.string().uuid(),
  automationOrderId: z.string().uuid().optional(),
  topic: z.string().min(3).max(220).optional(),
  wordCount: z.number().int().min(700).max(2500).default(1200)
});

export const publishBloggerSchema = z.object({
  postId: z.string().uuid(),
  bloggerAccountId: z.string().uuid(),
  bloggerBlogId: z.string().min(1),
  isDraft: z.boolean().default(true)
});

export const createPinSchema = z.object({
  postId: z.string().uuid(),
  pinterestAccountId: z.string().uuid(),
  pinterestBoardId: z.string().min(1),
  title: z.string().min(3).max(100),
  description: z.string().min(10).max(500),
  hashtags: z.array(z.string()).default([]),
  pinterestImageUrl: z.string().url()
});

export const adsChecklistSchema = z.object({
  postId: z.string().uuid().optional(),
  hasAdsEnabled: z.boolean().default(false),
  privacyPolicyUrl: z.string().url().optional().or(z.literal("")),
  contactPageUrl: z.string().url().optional().or(z.literal("")),
  aboutPageUrl: z.string().url().optional().or(z.literal("")),
  termsPageUrl: z.string().url().optional().or(z.literal("")),
  originalContentCheck: z.boolean().default(false),
  prohibitedContentCheck: z.boolean().default(false),
  navigationCheck: z.boolean().default(false),
  mobileFriendlyCheck: z.boolean().default(false),
  adPlacementCheck: z.boolean().default(false),
  invalidTrafficPolicyCheck: z.boolean().default(false),
  notes: z.string().optional()
});

export const settingsSchema = z.object({
  defaultTimezone: z.string().default("Asia/Kolkata"),
  defaultLanguage: z.string().default("English"),
  defaultTone: z.string().default("Helpful"),
  defaultGeminiModel: z.string().default("gemini-2.5-flash"),
  emailNotifications: z.boolean().default(true),
  jobFailureNotifications: z.boolean().default(true),
  autoRetryEnabled: z.boolean().default(true),
  defaultMinSeoScore: z.number().int().min(0).max(100).default(70),
  adsCheckRequired: z.boolean().default(true)
});


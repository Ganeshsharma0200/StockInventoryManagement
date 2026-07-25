import { GoogleGenAI } from "@google/genai";
import { prisma } from "@/lib/prisma";
import { env } from "@/lib/env";
import { decryptSecret } from "@/lib/security/crypto";
import { slugify, safeJsonParse } from "@/lib/utils";

type BlogInput = {
  apiKey?: string;
  model?: string;
  niche: string;
  topic?: string;
  targetAudience: string;
  language: string;
  tone: string;
  wordCount: number;
  bloggerLabels: string[];
};

export type BlogPackage = {
  topic: string;
  seoTitle: string;
  focusKeyword: string;
  relatedKeywords: string[];
  slug: string;
  metaDescription: string;
  outline: { level: "H2" | "H3"; heading: string; summary: string }[];
  articleMarkdown: string;
  articleHtml: string;
  faq: { question: string; answer: string }[];
  conclusion: string;
  bloggerLabels: string[];
  imageAltText: string;
  blogImagePrompt: string;
  pinterestPinTitle: string;
  pinterestPinDescription: string;
  pinterestTextOverlay: string;
  pinterestImagePrompt: string;
};

export async function getGeminiApiKey(accountId: string, userId: string) {
  const account = await prisma.publishingAccount.findFirst({
    where: { id: accountId, userId, provider: "GEMINI" }
  });
  if (!account?.encryptedApiKey) return "";
  return decryptSecret(account.encryptedApiKey);
}

async function generateJson<T>(apiKey: string | undefined, model: string, prompt: string, fallback: T) {
  if (!apiKey) return fallback;

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json"
    }
  });

  return safeJsonParse<T>(response.text ?? "", fallback);
}

export async function generateTopic(input: BlogInput) {
  const fallbackTopic = input.topic || `${input.niche} ideas for ${input.targetAudience}`;
  const fallback = {
    topic: fallbackTopic,
    focusKeyword: fallbackTopic.toLowerCase().slice(0, 80),
    relatedKeywords: [input.niche.toLowerCase(), "beginner guide"],
    searchIntent: "informational"
  };

  const prompt = `
Return JSON only. Generate one SEO blog topic for a Blogger post.
Niche: ${input.niche}
User topic: ${input.topic ?? ""}
Target audience: ${input.targetAudience}
Language: ${input.language}
Tone: ${input.tone}
Return: {"topic":"string","focusKeyword":"string","relatedKeywords":["string"],"searchIntent":"informational"}
`;

  return generateJson(input.apiKey, input.model ?? env.geminiDefaultModel, prompt, fallback);
}

export async function generateBlogPackage(input: BlogInput): Promise<BlogPackage> {
  const topic = input.topic || `${input.niche} ideas for ${input.targetAudience}`;
  const slug = slugify(topic).slice(0, 120) || "generated-blog-post";
  const fallback: BlogPackage = {
    topic,
    seoTitle: topic,
    focusKeyword: topic.toLowerCase().slice(0, 80),
    relatedKeywords: [input.niche, "guide", "tips"],
    slug,
    metaDescription: `Read this helpful guide about ${topic} for ${input.targetAudience}.`,
    outline: [
      { level: "H2", heading: "Introduction", summary: "Explain the reader problem." },
      { level: "H2", heading: "Practical Tips", summary: "Share useful steps and examples." },
      { level: "H2", heading: "Common Mistakes", summary: "Explain what to avoid." }
    ],
    articleMarkdown: `# ${topic}\n\nThis guide helps ${input.targetAudience} understand ${topic} with practical, beginner-friendly tips.\n\n## Practical Tips\n\nStart with one clear goal, choose simple actions, and avoid unnecessary complexity.\n\n## Common Mistakes\n\nDo not copy random advice without checking whether it fits your situation.\n\n## Conclusion\n\nUse these ideas as a starting point and adapt them to your needs.`,
    articleHtml: `<h1>${topic}</h1><p>This guide helps ${input.targetAudience} understand ${topic} with practical, beginner-friendly tips.</p><h2>Practical Tips</h2><p>Start with one clear goal, choose simple actions, and avoid unnecessary complexity.</p><h2>Common Mistakes</h2><p>Do not copy random advice without checking whether it fits your situation.</p><h2>Conclusion</h2><p>Use these ideas as a starting point and adapt them to your needs.</p>`,
    faq: [
      { question: `What is the best way to start with ${topic}?`, answer: "Start with a simple goal and choose one practical action you can complete today." }
    ],
    conclusion: "Use these ideas as a starting point and adapt them to your needs.",
    bloggerLabels: input.bloggerLabels.length ? input.bloggerLabels : [input.niche, "Guide"],
    imageAltText: `Helpful visual for ${topic}`,
    blogImagePrompt: `Create a clean blog image about ${topic} for ${input.targetAudience}.`,
    pinterestPinTitle: topic,
    pinterestPinDescription: `Save this helpful guide about ${topic}.`,
    pinterestTextOverlay: topic.slice(0, 45),
    pinterestImagePrompt: `Create a vertical 1000x1500 Pinterest image about ${topic} with clean readable overlay space.`
  };

  const prompt = `
You are an expert SEO blog writer and Pinterest content planner.
Return valid JSON only, no markdown fences.
Create a complete Blogger-ready blog package.

Input:
- Niche: ${input.niche}
- Topic: ${topic}
- Target audience: ${input.targetAudience}
- Language: ${input.language}
- Tone: ${input.tone}
- Word count: ${input.wordCount}
- Blogger labels: ${input.bloggerLabels.join(", ")}

Required JSON shape:
{
  "topic":"string",
  "seoTitle":"string",
  "focusKeyword":"string",
  "relatedKeywords":["string"],
  "slug":"lowercase-url-slug",
  "metaDescription":"string",
  "outline":[{"level":"H2","heading":"string","summary":"string"}],
  "articleMarkdown":"string",
  "articleHtml":"string",
  "faq":[{"question":"string","answer":"string"}],
  "conclusion":"string",
  "bloggerLabels":["string"],
  "imageAltText":"string",
  "blogImagePrompt":"string",
  "pinterestPinTitle":"string",
  "pinterestPinDescription":"string",
  "pinterestTextOverlay":"string",
  "pinterestImagePrompt":"string"
}

Rules:
- Be original, useful, beginner-friendly, and non-spammy.
- Use the focus keyword naturally.
- Do not include fake claims, fake citations, or ad-click language.
`;

  const result = await generateJson(input.apiKey, input.model ?? env.geminiDefaultModel, prompt, fallback);
  return {
    ...fallback,
    ...result,
    slug: slugify(result.slug || result.seoTitle || topic) || fallback.slug
  };
}

export async function generatePinterestAssets(input: {
  apiKey?: string;
  model?: string;
  blogTitle: string;
  bloggerPostUrl: string;
  niche: string;
  targetAudience: string;
  boardName: string;
}) {
  const fallback = {
    pinTitle: input.blogTitle.slice(0, 100),
    pinDescription: `Save this guide for practical ${input.niche} ideas and read the full post on Blogger.`,
    hashtags: [`#${input.niche.replace(/\s+/g, "")}`.slice(0, 40), "#BlogTips"],
    textOverlay: input.blogTitle.slice(0, 45),
    pinterestImagePrompt: `Create a vertical 1000x1500 Pinterest image for ${input.blogTitle}.`,
    destinationUrl: input.bloggerPostUrl
  };

  const prompt = `
Return JSON only. Create Pinterest Pin assets.
Blog title: ${input.blogTitle}
Blogger post URL: ${input.bloggerPostUrl}
Niche: ${input.niche}
Target audience: ${input.targetAudience}
Board: ${input.boardName}
Rules: destinationUrl must exactly equal the Blogger post URL. Avoid spam, clickbait, and ad-click language.
Shape: {"pinTitle":"string","pinDescription":"string","hashtags":["string"],"textOverlay":"string","pinterestImagePrompt":"string","destinationUrl":"${input.bloggerPostUrl}"}
`;

  return generateJson(input.apiKey, input.model ?? env.geminiDefaultModel, prompt, fallback);
}


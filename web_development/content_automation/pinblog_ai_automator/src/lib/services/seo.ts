import { slugify } from "@/lib/utils";

export type SeoResult = {
  score: number;
  status: "NOT_CHECKED" | "NEEDS_IMPROVEMENT" | "PUBLISH_READY" | "FAILED";
  passedChecks: string[];
  failedChecks: string[];
  suggestions: string[];
  wordCount: number;
};

export function analyzeSeo(input: {
  title: string;
  metaDescription: string;
  focusKeyword: string;
  slug: string;
  articleHtml: string;
  bloggerLabels: string[];
  imageAltText?: string;
  pinterestCta?: string;
}): SeoResult {
  const text = input.articleHtml.replace(/<[^>]+>/g, " ");
  const words = text.split(/\s+/).filter(Boolean);
  const headings = Array.from(input.articleHtml.matchAll(/<h([1-3])[^>]*>(.*?)<\/h\1>/gi)).map((match) => ({
    level: match[1],
    text: match[2].replace(/<[^>]+>/g, "").trim()
  }));
  const h1Count = headings.filter((heading) => heading.level === "1").length;
  const keyword = input.focusKeyword.toLowerCase();
  const keywordCount = keyword ? text.toLowerCase().split(keyword).length - 1 : 0;
  const duplicateHeadings = headings.filter((heading, index) =>
    headings.findIndex((candidate) => candidate.text.toLowerCase() === heading.text.toLowerCase()) !== index
  );

  const checks: { ok: boolean; label: string; suggestion: string; points: number }[] = [
    {
      ok: input.title.length >= 35 && input.title.length <= 75,
      label: "SEO title length",
      suggestion: "Keep the SEO title clear and close to 45-65 characters.",
      points: 8
    },
    {
      ok: input.metaDescription.length >= 100 && input.metaDescription.length <= 180,
      label: "Meta description length",
      suggestion: "Write a useful meta description around 120-160 characters.",
      points: 8
    },
    {
      ok: keywordCount >= 2 && input.title.toLowerCase().includes(keyword.split(" ")[0] ?? ""),
      label: "Focus keyword usage",
      suggestion: "Use the focus keyword naturally in title, intro, one heading, and body.",
      points: 10
    },
    {
      ok: input.slug === slugify(input.slug) && input.slug.split("-").length <= 8,
      label: "URL slug quality",
      suggestion: "Use a short lowercase slug separated by hyphens.",
      points: 6
    },
    {
      ok: h1Count === 1,
      label: "H1 usage",
      suggestion: "Use exactly one H1 heading.",
      points: 8
    },
    {
      ok: headings.filter((heading) => heading.level === "2").length >= 2,
      label: "H2/H3 structure",
      suggestion: "Add useful H2 sections and H3 subpoints when needed.",
      points: 7
    },
    {
      ok: words.length >= 700,
      label: "Content depth and word count",
      suggestion: "Expand the article with examples, steps, FAQs, and specific advice.",
      points: 14
    },
    {
      ok: /faq/i.test(input.articleHtml),
      label: "FAQ section",
      suggestion: "Add a FAQ section with 4-6 useful questions.",
      points: 6
    },
    {
      ok: Boolean(input.imageAltText && input.imageAltText.length > 12),
      label: "Image alt text",
      suggestion: "Add natural descriptive alt text for the image.",
      points: 5
    },
    {
      ok: keywordCount <= Math.max(8, Math.ceil(words.length * 0.02)),
      label: "Keyword stuffing",
      suggestion: "Reduce exact-match keyword repetition and use natural variations.",
      points: 8
    },
    {
      ok: duplicateHeadings.length === 0,
      label: "Duplicate headings",
      suggestion: "Rename or merge repeated headings.",
      points: 4
    },
    {
      ok: Boolean(input.pinterestCta && !/click ads?/i.test(input.pinterestCta)),
      label: "Pinterest CTA",
      suggestion: "Add a truthful CTA that invites users to save or read the full guide.",
      points: 5
    },
    {
      ok: input.bloggerLabels.length >= 2 && input.bloggerLabels.length <= 6,
      label: "Blogger label quality",
      suggestion: "Use 2-6 concise Blogger labels.",
      points: 5
    },
    {
      ok: !/click (the )?ads?/i.test(text),
      label: "Publish readiness",
      suggestion: "Remove ad-click language and other policy-risky wording.",
      points: 6
    }
  ];

  const score = checks.reduce((sum, check) => sum + (check.ok ? check.points : 0), 0);
  const failed = checks.filter((check) => !check.ok);

  return {
    score,
    status: score >= 80 && failed.length === 0 ? "PUBLISH_READY" : score >= 60 ? "NEEDS_IMPROVEMENT" : "FAILED",
    passedChecks: checks.filter((check) => check.ok).map((check) => check.label),
    failedChecks: failed.map((check) => check.label),
    suggestions: failed.map((check) => check.suggestion),
    wordCount: words.length
  };
}


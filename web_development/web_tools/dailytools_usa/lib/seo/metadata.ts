import type { Metadata } from "next";
import { toolMap, type ToolSlug } from "@/data/tools";

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "DailyTools USA";

export function pageMetadata(input: { title: string; description: string; path: string }): Metadata {
  const url = new URL(input.path, siteUrl).toString();
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: url },
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      siteName,
      images: [{ url: "/og/default.png", width: 1200, height: 630, alt: siteName }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: ["/og/default.png"],
    },
  };
}

export function toolMetadata(slug: ToolSlug) {
  const tool = toolMap[slug];
  return pageMetadata({
    title: `${tool.title} | ${siteName}`,
    description: tool.description,
    path: `/${slug}`,
  });
}

import type { MetadataRoute } from "next";
import { publicRoutes } from "@/data/tools";
import { siteUrl } from "@/lib/seo/metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map((route) => ({
    url: new URL(`/${route}`, siteUrl).toString(),
    lastModified: new Date("2026-07-10"),
    changeFrequency: route ? "monthly" : "weekly",
    priority: route ? 0.7 : 1,
  }));
}

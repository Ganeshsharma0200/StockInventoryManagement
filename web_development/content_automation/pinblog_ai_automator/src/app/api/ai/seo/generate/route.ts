import { ok, readJson, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { analyzeSeo } from "@/lib/services/seo";
import { AppError } from "@/lib/errors";
import { z } from "zod";

export const POST = route(async (req) => {
  const user = await requireUser();
  const { postId } = await readJson(req, z.object({ postId: z.string().uuid() }));
  const post = await prisma.post.findFirst({
    where: { id: postId, userId: user.id },
    include: { blogImages: true }
  });
  if (!post) throw new AppError("POST_NOT_FOUND", "Post not found.", 404);
  const seo = analyzeSeo({
    title: post.title,
    metaDescription: post.excerpt ?? "",
    focusKeyword: post.focusKeyword ?? "",
    slug: post.slug,
    articleHtml: post.articleHtml,
    bloggerLabels: post.bloggerLabels,
    imageAltText: post.blogImages[0]?.altText,
    pinterestCta: "Read the full post"
  });
  const metadata = await prisma.seoMetadata.upsert({
    where: { postId: post.id },
    update: {
      seoScore: seo.score,
      wordCount: seo.wordCount,
      passedChecks: seo.passedChecks,
      failedChecks: seo.failedChecks,
      suggestions: seo.suggestions,
      status: seo.status
    },
    create: {
      userId: user.id,
      postId: post.id,
      seoTitle: post.title,
      metaDescription: post.excerpt ?? "",
      focusKeyword: post.focusKeyword,
      seoScore: seo.score,
      wordCount: seo.wordCount,
      passedChecks: seo.passedChecks,
      failedChecks: seo.failedChecks,
      suggestions: seo.suggestions,
      status: seo.status
    }
  });
  return ok({ seo: metadata });
});


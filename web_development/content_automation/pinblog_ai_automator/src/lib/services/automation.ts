import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import { getIstDateString } from "@/lib/utils";
import { getGeminiApiKey, generateBlogPackage, generatePinterestAssets } from "@/lib/services/gemini";
import { analyzeSeo } from "@/lib/services/seo";
import { insertImageIntoBloggerHtml, resolveImageAsset } from "@/lib/services/image";
import { publishToBlogger } from "@/lib/services/blogger";
import { createPinterestPin } from "@/lib/services/pinterest";

type StepStatus = "running" | "completed" | "failed" | "skipped";

async function appendJobStep(
  jobId: string,
  stepKey: string,
  status: StepStatus,
  message: string,
  metadata: Prisma.InputJsonObject = {}
) {
  const job = await prisma.publishingJob.findUnique({ where: { id: jobId } });
  const existing = Array.isArray((job?.jobMetadata as { steps?: Prisma.JsonArray } | null)?.steps)
    ? ((job?.jobMetadata as { steps: Prisma.JsonArray }).steps)
    : [];
  const metadataValue = {
    ...((job?.jobMetadata as Record<string, Prisma.JsonValue> | null) ?? {}),
    steps: [
      ...existing,
      {
        stepKey,
        status,
        message,
        metadata,
        createdAt: new Date().toISOString()
      }
    ]
  } satisfies Prisma.InputJsonObject;
  await prisma.publishingJob.update({
    where: { id: jobId },
    data: {
      currentStep: stepKey,
      jobMetadata: metadataValue
    }
  });
}

async function runStep(jobId: string, stepKey: string, message: string, fn: () => Promise<void>) {
  await appendJobStep(jobId, stepKey, "running", message);
  try {
    await fn();
    await appendJobStep(jobId, stepKey, "completed", `${message} completed.`);
  } catch (error) {
    const appError = error instanceof AppError
      ? error
      : new AppError("STEP_FAILED", error instanceof Error ? error.message : "Step failed.", 500, true);
    await appendJobStep(jobId, stepKey, "failed", appError.message, { code: appError.code });
    throw appError;
  }
}

export async function generateAndSaveBlog(input: {
  userId: string;
  projectId: string;
  automationOrderId?: string;
  topic?: string;
  wordCount?: number;
}) {
  const project = await prisma.project.findFirst({
    where: { id: input.projectId, userId: input.userId }
  });
  if (!project) throw new AppError("PROJECT_NOT_FOUND", "Project not found.", 404);

  const order = input.automationOrderId
    ? await prisma.automationOrder.findFirst({ where: { id: input.automationOrderId, userId: input.userId } })
    : null;

  const geminiAccountId = order?.geminiAccountId;
  const apiKey = geminiAccountId ? await getGeminiApiKey(geminiAccountId, input.userId) : "";
  const blogPackage = await generateBlogPackage({
    apiKey,
    model: order?.geminiModel,
    niche: order?.nicheOverride ?? project.niche,
    topic: input.topic ?? order?.topicSeed ?? undefined,
    targetAudience: order?.targetAudienceOverride ?? project.targetAudience,
    language: order?.language ?? project.language,
    tone: order?.tone ?? project.tone,
    wordCount: input.wordCount ?? 1200,
    bloggerLabels: project.defaultKeywords.length ? project.defaultKeywords : [project.niche, "Guide"]
  });

  const seo = analyzeSeo({
    title: blogPackage.seoTitle,
    metaDescription: blogPackage.metaDescription,
    focusKeyword: blogPackage.focusKeyword,
    slug: blogPackage.slug,
    articleHtml: blogPackage.articleHtml,
    bloggerLabels: blogPackage.bloggerLabels,
    imageAltText: blogPackage.imageAltText,
    pinterestCta: blogPackage.pinterestPinDescription
  });

  const post = await prisma.post.create({
    data: {
      userId: input.userId,
      projectId: project.id,
      automationOrderId: order?.id,
      title: blogPackage.seoTitle,
      slug: blogPackage.slug,
      topic: blogPackage.topic,
      excerpt: blogPackage.metaDescription,
      focusKeyword: blogPackage.focusKeyword,
      secondaryKeywords: blogPackage.relatedKeywords,
      language: project.language,
      tone: project.tone,
      articleHtml: blogPackage.articleHtml,
      articleMarkdown: blogPackage.articleMarkdown,
      bloggerLabels: blogPackage.bloggerLabels,
      status: seo.status === "PUBLISH_READY" ? "READY" : "GENERATED",
      rawAiOutput: blogPackage,
      seoMetadata: {
        create: {
          userId: input.userId,
          seoTitle: blogPackage.seoTitle,
          metaDescription: blogPackage.metaDescription,
          focusKeyword: blogPackage.focusKeyword,
          seoScore: seo.score,
          wordCount: seo.wordCount,
          passedChecks: seo.passedChecks,
          failedChecks: seo.failedChecks,
          suggestions: seo.suggestions,
          status: seo.status
        }
      },
      blogImages: {
        create: {
          userId: input.userId,
          prompt: blogPackage.blogImagePrompt,
          altText: blogPackage.imageAltText,
          provider: "placeholder",
          pinterestImageUrl: null,
          blogImageUrl: null,
          status: "PROMPT_READY",
          generationMetadata: {
            pinterestImagePrompt: blogPackage.pinterestImagePrompt,
            pinterestTextOverlay: blogPackage.pinterestTextOverlay
          }
        }
      }
    },
    include: {
      seoMetadata: true,
      blogImages: true
    }
  });

  return { post, blogPackage, seo };
}

export async function createDailyJobOnce(orderId: string, runDateIst = getIstDateString()) {
  const order = await prisma.automationOrder.findUnique({
    where: { id: orderId },
    include: { project: true }
  });
  if (!order) throw new AppError("ORDER_NOT_FOUND", "Automation order not found.", 404);

  const runDate = new Date(`${runDateIst}T00:00:00.000Z`);
  const existing = await prisma.publishingJob.findUnique({
    where: {
      automationOrderId_runDateIst: {
        automationOrderId: order.id,
        runDateIst: runDate
      }
    }
  });
  if (existing) return { job: existing, created: false };

  const job = await prisma.publishingJob.create({
    data: {
      userId: order.userId,
      projectId: order.projectId,
      automationOrderId: order.id,
      runDateIst: runDate,
      idempotencyKey: `daily:${order.id}:${runDateIst}`,
      status: "QUEUED",
      timezone: order.timezone
    }
  });

  return { job, created: true };
}

export async function runPublishingJob(jobId: string) {
  const job = await prisma.publishingJob.findUnique({
    where: { id: jobId },
    include: {
      automationOrder: {
        include: {
          project: true,
          pinterestBoard: true
        }
      }
    }
  });
  if (!job) throw new AppError("JOB_NOT_FOUND", "Publishing job not found.", 404);

  const order = job.automationOrder;
  let postId = "";
  let bloggerPostUrl = "";
  let pinterestPinUrl = "";

  await prisma.publishingJob.update({
    where: { id: job.id },
    data: { status: "RUNNING", startedAt: new Date(), lockedAt: new Date() }
  });

  try {
    await runStep(job.id, "generate_blog_post", "Generating SEO blog post", async () => {
      const { post } = await generateAndSaveBlog({
        userId: job.userId,
        projectId: job.projectId,
        automationOrderId: order.id,
        topic: order.topicSeed ?? undefined,
        wordCount: order.contentLength === "LONG" ? 1800 : order.contentLength === "SHORT" ? 800 : 1200
      });
      postId = post.id;
      await prisma.post.update({
        where: { id: post.id },
        data: { publishingJobId: job.id }
      });
    });

    await runStep(job.id, "generate_blog_image", "Generating and uploading image", async () => {
      const post = await prisma.post.findUnique({ where: { id: postId }, include: { blogImages: true } });
      if (!post) throw new AppError("POST_NOT_FOUND", "Generated post not found.", 404);
      const image = await resolveImageAsset({
        title: post.title,
        blogImagePrompt: post.blogImages[0]?.prompt ?? post.title,
        pinterestImagePrompt: String((post.blogImages[0]?.generationMetadata as { pinterestImagePrompt?: string } | null)?.pinterestImagePrompt ?? post.title)
      });
      await prisma.blogImage.update({
        where: { id: post.blogImages[0].id },
        data: {
          blogImageUrl: image.blogImageUrl,
          pinterestImageUrl: image.pinterestImageUrl,
          storagePath: image.storagePath,
          status: "READY"
        }
      });
    });

    await runStep(job.id, "publish_blogger", "Publishing Blogger post", async () => {
      const post = await prisma.post.findUnique({ where: { id: postId }, include: { blogImages: true } });
      if (!post) throw new AppError("POST_NOT_FOUND", "Generated post not found.", 404);
      const image = post.blogImages[0];
      const html = image?.blogImageUrl
        ? insertImageIntoBloggerHtml(post.articleHtml, image.blogImageUrl, image.altText)
        : post.articleHtml;

      const blogger = await publishToBlogger({
        accountId: order.bloggerAccountId,
        userId: job.userId,
        blogId: order.bloggerBlogId,
        title: post.title,
        html,
        labels: post.bloggerLabels,
        isDraft: order.draftMode
      });
      bloggerPostUrl = blogger.bloggerPostUrl;
      await prisma.post.update({
        where: { id: post.id },
        data: {
          articleHtml: html,
          bloggerAccountId: order.bloggerAccountId,
          bloggerBlogId: order.bloggerBlogId,
          bloggerPostId: blogger.bloggerPostId,
          bloggerPostUrl: blogger.bloggerPostUrl,
          publishedAt: blogger.publishedAt,
          status: "PUBLISHED"
        }
      });
    });

    await runStep(job.id, "create_pinterest_pin", "Creating Pinterest Pin", async () => {
      const post = await prisma.post.findUnique({ where: { id: postId }, include: { blogImages: true } });
      if (!post?.bloggerPostUrl) {
        throw new AppError("BLOGGER_URL_MISSING", "Blogger post URL is required before Pinterest Pin creation.", 400);
      }
      const image = post.blogImages[0];
      if (!image?.pinterestImageUrl) {
        throw new AppError("IMAGE_URL_NOT_PUBLIC", "Pinterest image URL is missing.", 400);
      }

      const apiKey = await getGeminiApiKey(order.geminiAccountId, job.userId);
      const assets = await generatePinterestAssets({
        apiKey,
        model: order.geminiModel,
        blogTitle: post.title,
        bloggerPostUrl: post.bloggerPostUrl,
        niche: order.project.niche,
        targetAudience: order.project.targetAudience,
        boardName: order.pinterestBoard?.name ?? order.pinterestBoardId
      });

      if (assets.destinationUrl !== post.bloggerPostUrl) {
        throw new AppError("DESTINATION_URL_MISMATCH", "Pinterest destination URL must match Blogger post URL.", 400);
      }

      const created = await createPinterestPin({
        accountId: order.pinterestAccountId,
        userId: job.userId,
        boardId: order.pinterestBoardId,
        title: assets.pinTitle,
        description: `${assets.pinDescription} ${assets.hashtags.join(" ")}`.trim(),
        imageUrl: image.pinterestImageUrl,
        destinationUrl: post.bloggerPostUrl
      });

      bloggerPostUrl = post.bloggerPostUrl;
      pinterestPinUrl = created.pinterestPinUrl;
      await prisma.pinterestPin.create({
        data: {
          userId: job.userId,
          projectId: job.projectId,
          postId: post.id,
          publishingJobId: job.id,
          pinterestAccountId: order.pinterestAccountId,
          pinterestBoardRowId: order.pinterestBoardRowId,
          pinterestBoardId: order.pinterestBoardId,
          pinterestPinId: created.pinterestPinId,
          pinterestPinUrl: created.pinterestPinUrl,
          title: assets.pinTitle,
          description: assets.pinDescription,
          hashtags: assets.hashtags,
          destinationUrl: post.bloggerPostUrl,
          blogImageUrl: image.blogImageUrl,
          pinterestImageUrl: image.pinterestImageUrl,
          mediaSource: { source_type: "image_url", url: image.pinterestImageUrl },
          status: "CREATED",
          publishedAt: new Date()
        }
      });
    });

    await prisma.publishingJob.update({
      where: { id: job.id },
      data: {
        status: "COMPLETED",
        currentStep: "finalize",
        completedAt: new Date(),
        lockedAt: null,
        jobMetadata: {
          ...(job.jobMetadata as Record<string, unknown> | null),
          bloggerPostUrl,
          pinterestPinUrl
        }
      }
    });

    await prisma.automationOrder.update({
      where: { id: order.id },
      data: { lastRunAt: new Date() }
    });
  } catch (error) {
    const appError = error instanceof AppError
      ? error
      : new AppError("JOB_FAILED", error instanceof Error ? error.message : "Job failed.", 500, true);
    const retryable = appError.retryable;
    await prisma.errorLog.create({
      data: {
        userId: job.userId,
        projectId: job.projectId,
        automationOrderId: order.id,
        publishingJobId: job.id,
        source: job.currentStep ?? "automation",
        errorCode: appError.code,
        errorMessage: appError.message,
        retryable,
        metadata: {}
      }
    });
    await prisma.publishingJob.update({
      where: { id: job.id },
      data: {
        status: retryable ? "RETRY_SCHEDULED" : "FAILED",
        retryEligible: retryable,
        nextRetryAt: retryable ? new Date(Date.now() + 5 * 60 * 1000) : null,
        failedAt: new Date(),
        lockedAt: null,
        failureCode: appError.code,
        failureMessage: appError.message
      }
    });
    throw appError;
  }
}

export async function runDueDailyOrders() {
  const runDateIst = getIstDateString();
  const orders = await prisma.automationOrder.findMany({
    where: {
      automationStatus: "ACTIVE",
      timezone: "Asia/Kolkata"
    },
    include: { project: true }
  });

  const summary = {
    runDateIst,
    processed: orders.length,
    created: 0,
    skipped: 0,
    completed: 0,
    failed: 0
  };

  for (const order of orders) {
    const { job, created } = await createDailyJobOnce(order.id, runDateIst);
    if (!created) {
      summary.skipped += 1;
      continue;
    }
    summary.created += 1;

    try {
      await runPublishingJob(job.id);
      summary.completed += 1;
    } catch {
      summary.failed += 1;
    }
  }

  return summary;
}

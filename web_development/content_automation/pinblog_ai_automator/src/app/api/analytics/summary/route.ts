import { ok, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const GET = route(async (req) => {
  const user = await requireUser();
  const projectId = new URL(req.url).searchParams.get("projectId") ?? undefined;
  const [posts, pins, jobs, snapshots] = await Promise.all([
    prisma.post.count({ where: { userId: user.id, projectId, status: "PUBLISHED" } }),
    prisma.pinterestPin.count({ where: { userId: user.id, projectId, status: "CREATED" } }),
    prisma.publishingJob.count({ where: { userId: user.id, projectId, status: "FAILED" } }),
    prisma.analyticsSnapshot.findMany({ where: { userId: user.id, projectId }, take: 30, orderBy: { snapshotDate: "desc" } })
  ]);
  return ok({
    summary: {
      publishedPosts: posts,
      createdPins: pins,
      failedJobs: jobs,
      bloggerPageViews: snapshots.reduce((sum, item) => sum + item.bloggerPageViews, 0),
      pinterestClicks: snapshots.reduce((sum, item) => sum + item.pinterestClicks, 0)
    },
    trend: snapshots
  });
});


import { ok, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const GET = route(async () => {
  const user = await requireUser();
  const [projects, activeOrders, posts, pins, failedJobs, recentJobs] = await Promise.all([
    prisma.project.count({ where: { userId: user.id, status: { not: "ARCHIVED" } } }),
    prisma.automationOrder.count({ where: { userId: user.id, automationStatus: "ACTIVE" } }),
    prisma.post.count({ where: { userId: user.id, status: "PUBLISHED" } }),
    prisma.pinterestPin.count({ where: { userId: user.id, status: "CREATED" } }),
    prisma.publishingJob.count({ where: { userId: user.id, status: "FAILED" } }),
    prisma.publishingJob.findMany({
      where: { userId: user.id },
      include: { post: true, pinterestPin: true },
      orderBy: { createdAt: "desc" },
      take: 5
    })
  ]);
  return ok({ stats: { projects, activeOrders, posts, pins, failedJobs }, recentJobs });
});


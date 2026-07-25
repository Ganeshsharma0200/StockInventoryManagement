import { ok, route } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const GET = route(async () => {
  await requireAdmin();
  const [users, projects, orders, jobs, failed] = await Promise.all([
    prisma.user.count(),
    prisma.project.count({ where: { status: "ACTIVE" } }),
    prisma.automationOrder.count({ where: { automationStatus: "ACTIVE" } }),
    prisma.publishingJob.count(),
    prisma.publishingJob.count({ where: { status: "FAILED" } })
  ]);
  return ok({ stats: { users, projects, orders, jobs, failed } });
});


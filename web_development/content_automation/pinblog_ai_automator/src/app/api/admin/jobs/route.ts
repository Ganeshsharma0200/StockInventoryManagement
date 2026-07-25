import { ok, route } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const GET = route(async () => {
  await requireAdmin();
  const jobs = await prisma.publishingJob.findMany({
    include: { user: true, project: true, errorLogs: { take: 1, orderBy: { createdAt: "desc" } } },
    orderBy: { createdAt: "desc" },
    take: 100
  });
  return ok({ items: jobs });
});


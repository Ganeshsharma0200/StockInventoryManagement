import { ok, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const GET = route(async (req) => {
  const user = await requireUser();
  const url = new URL(req.url);
  const projectId = url.searchParams.get("projectId") ?? undefined;
  const status = url.searchParams.get("status") ?? undefined;
  const jobs = await prisma.publishingJob.findMany({
    where: {
      userId: user.id,
      projectId,
      status: status ? status as never : undefined
    },
    include: {
      post: true,
      pinterestPin: true,
      errorLogs: { orderBy: { createdAt: "desc" }, take: 1 }
    },
    orderBy: { createdAt: "desc" },
    take: 50
  });
  return ok({ items: jobs });
});


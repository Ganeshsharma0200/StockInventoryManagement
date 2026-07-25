import { ok, route } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const GET = route(async () => {
  await requireAdmin();
  const errors = await prisma.errorLog.findMany({
    include: { user: true, project: true },
    orderBy: { createdAt: "desc" },
    take: 100
  });
  return ok({ items: errors });
});


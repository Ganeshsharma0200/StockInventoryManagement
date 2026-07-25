import { ok, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const GET = route(async (req) => {
  const user = await requireUser();
  const url = new URL(req.url);
  const projectId = url.searchParams.get("projectId") ?? undefined;
  const pins = await prisma.pinterestPin.findMany({
    where: { userId: user.id, projectId },
    include: { post: true },
    orderBy: { createdAt: "desc" },
    take: 50
  });
  return ok({ items: pins });
});


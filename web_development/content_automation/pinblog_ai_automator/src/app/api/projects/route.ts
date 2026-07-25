import { ok, readJson, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { projectSchema } from "@/lib/validation";

export const GET = route(async () => {
  const user = await requireUser();
  const projects = await prisma.project.findMany({
    where: { userId: user.id, status: { not: "ARCHIVED" } },
    orderBy: { createdAt: "desc" },
    include: { automationOrders: true, posts: { take: 3, orderBy: { createdAt: "desc" } } }
  });
  return ok({ items: projects });
});

export const POST = route(async (req) => {
  const user = await requireUser();
  const body = await readJson(req, projectSchema);
  const project = await prisma.project.create({
    data: {
      userId: user.id,
      name: body.name,
      slug: body.slug,
      niche: body.niche,
      targetAudience: body.targetAudience,
      language: body.language,
      tone: body.tone,
      defaultKeywords: body.defaultKeywords,
      excludedTopics: body.excludedTopics,
      adsReadinessChecklist: {
        create: { userId: user.id }
      }
    }
  });
  return ok({ project }, { status: 201 });
});


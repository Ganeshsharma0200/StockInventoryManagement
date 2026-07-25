import { ok, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { projectSchema } from "@/lib/validation";
import { AppError } from "@/lib/errors";

async function getProjectId(ctx: unknown) {
  return (await (ctx as { params: Promise<{ projectId: string }> }).params).projectId;
}

export const GET = route(async (_req, ctx) => {
  const user = await requireUser();
  const projectId = await getProjectId(ctx);
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId: user.id },
    include: {
      automationOrders: true,
      posts: { orderBy: { createdAt: "desc" }, take: 10 },
      adsReadinessChecklist: true
    }
  });
  if (!project) throw new AppError("PROJECT_NOT_FOUND", "Project not found.", 404);
  return ok({ project });
});

export const PATCH = route(async (req, ctx) => {
  const user = await requireUser();
  const projectId = await getProjectId(ctx);
  const existing = await prisma.project.findFirst({ where: { id: projectId, userId: user.id } });
  if (!existing) throw new AppError("PROJECT_NOT_FOUND", "Project not found.", 404);
  const body = projectSchema.partial().parse(await req.json());
  const project = await prisma.project.update({
    where: { id: projectId },
    data: body
  });
  return ok({ project });
});

export const DELETE = route(async (_req, ctx) => {
  const user = await requireUser();
  const projectId = await getProjectId(ctx);
  const existing = await prisma.project.findFirst({ where: { id: projectId, userId: user.id } });
  if (!existing) throw new AppError("PROJECT_NOT_FOUND", "Project not found.", 404);
  await prisma.project.update({
    where: { id: projectId },
    data: { status: "ARCHIVED", automationStatus: "ARCHIVED" }
  });
  return ok({ archived: true });
});

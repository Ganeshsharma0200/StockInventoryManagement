import { ok, readJson, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { adsChecklistSchema } from "@/lib/validation";
import { AppError } from "@/lib/errors";

async function getProjectId(ctx: unknown) {
  return (await (ctx as { params: Promise<{ projectId: string }> }).params).projectId;
}

export const GET = route(async (req, ctx) => {
  const user = await requireUser();
  const projectId = await getProjectId(ctx);
  const postId = new URL(req.url).searchParams.get("postId");
  const project = await prisma.project.findFirst({ where: { id: projectId, userId: user.id } });
  if (!project) throw new AppError("PROJECT_NOT_FOUND", "Project not found.", 404);
  const checklist = await prisma.adsReadinessChecklist.findFirst({
    where: { userId: user.id, projectId, postId: postId || null }
  });
  return ok({ checklist });
});

export const PATCH = route(async (req, ctx) => {
  const user = await requireUser();
  const projectId = await getProjectId(ctx);
  const body = await readJson(req, adsChecklistSchema);
  const checks = [
    body.hasAdsEnabled,
    body.originalContentCheck,
    body.prohibitedContentCheck,
    body.navigationCheck,
    body.mobileFriendlyCheck,
    body.adPlacementCheck,
    body.invalidTrafficPolicyCheck
  ];
  const adsStatus = checks.every(Boolean) ? "PASSED" : checks.some(Boolean) ? "NEEDS_REVIEW" : "NOT_STARTED";
  const existing = await prisma.adsReadinessChecklist.findFirst({
    where: { userId: user.id, projectId, postId: body.postId ?? null }
  });
  const checklist = existing
    ? await prisma.adsReadinessChecklist.update({
        where: { id: existing.id },
        data: { ...body, adsStatus, lastCheckedAt: new Date() }
      })
    : await prisma.adsReadinessChecklist.create({
        data: { userId: user.id, projectId, ...body, adsStatus, lastCheckedAt: new Date() }
      });
  await prisma.project.update({ where: { id: projectId }, data: { adsStatus } });
  return ok({ checklist });
});


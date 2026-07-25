import { ok, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";

async function getJobId(ctx: unknown) {
  return (await (ctx as { params: Promise<{ jobId: string }> }).params).jobId;
}

export const POST = route(async (_req, ctx) => {
  const user = await requireUser();
  const jobId = await getJobId(ctx);
  const job = await prisma.publishingJob.findFirst({ where: { id: jobId, userId: user.id } });
  if (!job) throw new AppError("JOB_NOT_FOUND", "Publishing job not found.", 404);
  await prisma.publishingJob.update({ where: { id: job.id }, data: { status: "CANCELLED", lockedAt: null } });
  return ok({ cancelled: true });
});


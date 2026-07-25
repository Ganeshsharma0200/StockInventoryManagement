import { ok, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { runPublishingJob } from "@/lib/services/automation";
import { AppError } from "@/lib/errors";

async function getJobId(ctx: unknown) {
  return (await (ctx as { params: Promise<{ jobId: string }> }).params).jobId;
}

export const POST = route(async (_req, ctx) => {
  const user = await requireUser();
  const jobId = await getJobId(ctx);
  const job = await prisma.publishingJob.findFirst({ where: { id: jobId, userId: user.id } });
  if (!job) throw new AppError("JOB_NOT_FOUND", "Publishing job not found.", 404);
  if (!job.retryEligible && job.status !== "FAILED") {
    throw new AppError("RETRY_NOT_ELIGIBLE", "This job is not eligible for retry.", 400);
  }
  await prisma.publishingJob.update({
    where: { id: job.id },
    data: { status: "QUEUED", retryCount: { increment: 1 }, retryEligible: false, nextRetryAt: null }
  });
  void runPublishingJob(job.id);
  return ok({ jobId: job.id, status: "queued" }, { status: 202 });
});


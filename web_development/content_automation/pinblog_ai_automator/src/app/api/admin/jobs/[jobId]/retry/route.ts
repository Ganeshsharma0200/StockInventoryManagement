import { ok, route } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { runPublishingJob } from "@/lib/services/automation";

export const POST = route(async (_req, ctx) => {
  await requireAdmin();
  const jobId = (await (ctx as { params: Promise<{ jobId: string }> }).params).jobId;
  const job = await prisma.publishingJob.update({
    where: { id: jobId },
    data: { status: "QUEUED", retryEligible: false, retryCount: { increment: 1 } }
  });
  void runPublishingJob(job.id);
  return ok({ jobId: job.id, status: "queued" }, { status: 202 });
});


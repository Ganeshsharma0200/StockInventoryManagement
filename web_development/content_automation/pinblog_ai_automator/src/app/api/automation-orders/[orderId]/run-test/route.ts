import { ok, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { createDailyJobOnce, runPublishingJob } from "@/lib/services/automation";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import { getIstDateString } from "@/lib/utils";

async function getOrderId(ctx: unknown) {
  return (await (ctx as { params: Promise<{ orderId: string }> }).params).orderId;
}

export const POST = route(async (_req, ctx) => {
  const user = await requireUser();
  const orderId = await getOrderId(ctx);
  const order = await prisma.automationOrder.findFirst({ where: { id: orderId, userId: user.id } });
  if (!order) throw new AppError("ORDER_NOT_FOUND", "Automation order not found.", 404);
  const { job } = await createDailyJobOnce(orderId, `${getIstDateString()}-test`.slice(0, 10));
  void runPublishingJob(job.id);
  return ok({ jobId: job.id, status: "queued" }, { status: 202 });
});


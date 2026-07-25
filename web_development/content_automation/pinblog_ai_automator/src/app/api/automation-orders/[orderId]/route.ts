import { ok, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { automationOrderSchema } from "@/lib/validation";
import { AppError } from "@/lib/errors";

async function getOrderId(ctx: unknown) {
  return (await (ctx as { params: Promise<{ orderId: string }> }).params).orderId;
}

export const GET = route(async (_req, ctx) => {
  const user = await requireUser();
  const orderId = await getOrderId(ctx);
  const order = await prisma.automationOrder.findFirst({
    where: { id: orderId, userId: user.id },
    include: { project: true, pinterestBoard: true }
  });
  if (!order) throw new AppError("ORDER_NOT_FOUND", "Automation order not found.", 404);
  return ok({ order });
});

export const PATCH = route(async (req, ctx) => {
  const user = await requireUser();
  const orderId = await getOrderId(ctx);
  const existing = await prisma.automationOrder.findFirst({ where: { id: orderId, userId: user.id } });
  if (!existing) throw new AppError("ORDER_NOT_FOUND", "Automation order not found.", 404);
  const body = automationOrderSchema.partial().parse(await req.json());
  const order = await prisma.automationOrder.update({
    where: { id: orderId },
    data: body
  });
  return ok({ order });
});

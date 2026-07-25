import { ok, readJson, route } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export const PATCH = route(async (req, ctx) => {
  await requireAdmin();
  const projectId = (await (ctx as { params: Promise<{ projectId: string }> }).params).projectId;
  const body = await readJson(req, z.object({ reason: z.string().min(3).max(500) }));
  await prisma.project.update({ where: { id: projectId }, data: { automationStatus: "PAUSED" } });
  const pausedOrders = await prisma.automationOrder.updateMany({
    where: { projectId },
    data: { automationStatus: "PAUSED" }
  });
  return ok({ projectId, pausedOrders: pausedOrders.count, reason: body.reason });
});


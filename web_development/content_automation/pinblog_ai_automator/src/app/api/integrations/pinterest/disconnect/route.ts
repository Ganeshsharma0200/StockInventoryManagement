import { ok, readJson, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export const POST = route(async (req) => {
  const user = await requireUser();
  const { accountId } = await readJson(req, z.object({ accountId: z.string().uuid() }));
  const account = await prisma.publishingAccount.findFirst({
    where: { id: accountId, userId: user.id, provider: "PINTEREST" }
  });
  if (!account) return ok({ disconnected: true });
  await prisma.publishingAccount.update({
    where: { id: accountId },
    data: { connectionStatus: "DISABLED" }
  });
  await prisma.automationOrder.updateMany({
    where: { userId: user.id, pinterestAccountId: accountId },
    data: { automationStatus: "NEEDS_SETUP" }
  });
  return ok({ disconnected: true });
});

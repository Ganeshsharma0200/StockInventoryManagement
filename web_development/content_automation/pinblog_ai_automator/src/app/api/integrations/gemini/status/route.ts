import { ok, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const GET = route(async () => {
  const user = await requireUser();
  const accounts = await prisma.publishingAccount.findMany({
    where: { userId: user.id, provider: "GEMINI" },
    select: { id: true, accountLabel: true, connectionStatus: true, lastValidatedAt: true, metadata: true }
  });
  return ok({ accounts });
});


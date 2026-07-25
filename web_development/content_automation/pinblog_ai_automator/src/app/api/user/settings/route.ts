import { ok, readJson, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { settingsSchema } from "@/lib/validation";

export const GET = route(async () => {
  const user = await requireUser();
  const settings = await prisma.userSettings.upsert({
    where: { userId: user.id },
    update: {},
    create: { userId: user.id }
  });
  return ok({ settings });
});

export const PATCH = route(async (req) => {
  const user = await requireUser();
  const body = await readJson(req, settingsSchema);
  const settings = await prisma.userSettings.upsert({
    where: { userId: user.id },
    update: body,
    create: { userId: user.id, ...body }
  });
  return ok({ settings });
});


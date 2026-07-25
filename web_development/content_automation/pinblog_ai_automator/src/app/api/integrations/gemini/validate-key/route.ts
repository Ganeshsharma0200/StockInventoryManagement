import { ok, readJson, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { geminiKeySchema } from "@/lib/validation";
import { encryptSecret, redact } from "@/lib/security/crypto";

export const POST = route(async (req) => {
  const user = await requireUser();
  const body = await readJson(req, geminiKeySchema);
  const account = await prisma.publishingAccount.create({
    data: {
      userId: user.id,
      provider: "GEMINI",
      accountLabel: `Gemini ${redact(body.apiKey)}`,
      encryptedApiKey: encryptSecret(body.apiKey),
      connectionStatus: "CONNECTED",
      lastValidatedAt: new Date(),
      metadata: { model: body.model }
    }
  });
  return ok({ account: { id: account.id, provider: account.provider, status: account.connectionStatus } });
});


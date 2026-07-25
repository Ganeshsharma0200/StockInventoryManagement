import { NextResponse } from "next/server";
import { route } from "@/lib/api";
import { parseOAuthState } from "@/lib/oauth-state";
import { exchangePinterestCode } from "@/lib/services/pinterest";
import { prisma } from "@/lib/prisma";
import { encryptSecret } from "@/lib/security/crypto";
import { env } from "@/lib/env";
import { AppError } from "@/lib/errors";

export const GET = route(async (req) => {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const stateRaw = url.searchParams.get("state");
  if (!code || !stateRaw) throw new AppError("PINTEREST_OAUTH_FAILED", "Missing OAuth code or state.", 400);
  const state = parseOAuthState(stateRaw);
  const token = await exchangePinterestCode(code);
  await prisma.publishingAccount.create({
    data: {
      userId: state.userId,
      provider: "PINTEREST",
      accountLabel: "Pinterest account",
      encryptedAccessToken: encryptSecret(token.access_token),
      encryptedRefreshToken: token.refresh_token ? encryptSecret(token.refresh_token) : null,
      scopes: token.scope?.split(",") ?? [],
      tokenExpiresAt: token.expires_in ? new Date(Date.now() + token.expires_in * 1000) : null
    }
  });
  return NextResponse.redirect(`${env.appUrl}/integrations/pinterest?connected=1`);
});


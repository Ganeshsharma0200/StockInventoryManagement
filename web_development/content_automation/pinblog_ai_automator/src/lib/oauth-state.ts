import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "@/lib/env";
import { AppError } from "@/lib/errors";

type OAuthState = {
  userId: string;
  provider: "blogger" | "pinterest";
  projectId?: string;
  createdAt: number;
};

function sign(payload: string) {
  return createHmac("sha256", env.encryptionKey).update(payload).digest("base64url");
}

export function createOAuthState(input: Omit<OAuthState, "createdAt">) {
  const payload = Buffer.from(JSON.stringify({ ...input, createdAt: Date.now() })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function parseOAuthState(value: string): OAuthState {
  const [payload, signature] = value.split(".");
  if (!payload || !signature) {
    throw new AppError("OAUTH_STATE_INVALID", "OAuth state is invalid.", 400);
  }
  const expected = sign(payload);
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
    throw new AppError("OAUTH_STATE_INVALID", "OAuth state is invalid.", 400);
  }
  const state = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as OAuthState;
  if (Date.now() - state.createdAt > 15 * 60 * 1000) {
    throw new AppError("OAUTH_STATE_EXPIRED", "OAuth state expired.", 400);
  }
  return state;
}


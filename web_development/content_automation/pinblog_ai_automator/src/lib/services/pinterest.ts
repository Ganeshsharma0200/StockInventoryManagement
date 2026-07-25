import { env } from "@/lib/env";
import { AppError } from "@/lib/errors";
import { decryptSecret } from "@/lib/security/crypto";
import { prisma } from "@/lib/prisma";

export function getPinterestOAuthUrl(state: string) {
  const params = new URLSearchParams({
    client_id: env.pinterestClientId,
    redirect_uri: env.pinterestRedirectUri,
    response_type: "code",
    scope: "boards:read,pins:read,pins:write",
    state
  });
  return `https://www.pinterest.com/oauth/?${params.toString()}`;
}

export async function exchangePinterestCode(code: string) {
  const credentials = Buffer.from(`${env.pinterestClientId}:${env.pinterestClientSecret}`).toString("base64");
  const response = await fetch("https://api.pinterest.com/v5/oauth/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: env.pinterestRedirectUri
    })
  });

  if (!response.ok) throw new AppError("PINTEREST_OAUTH_FAILED", "Pinterest authorization failed.", 400, true);
  return response.json() as Promise<{ access_token: string; refresh_token?: string; expires_in?: number; scope?: string }>;
}

export async function listPinterestBoards(accountId: string, userId: string) {
  const account = await prisma.publishingAccount.findFirst({
    where: { id: accountId, userId, provider: "PINTEREST" }
  });
  if (!account?.encryptedAccessToken) throw new AppError("PINTEREST_NOT_CONNECTED", "Connect Pinterest first.", 400);

  const token = decryptSecret(account.encryptedAccessToken);
  const response = await fetch("https://api.pinterest.com/v5/boards", {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!response.ok) throw new AppError("PINTEREST_BOARD_LIST_FAILED", "Unable to load Pinterest boards.", response.status, true);
  const data = await response.json() as { items?: Array<{ id: string; name: string; description?: string; url?: string; privacy?: string }> };
  return data.items ?? [];
}

export async function createPinterestPin(input: {
  accountId: string;
  userId: string;
  boardId: string;
  title: string;
  description: string;
  imageUrl: string;
  destinationUrl: string;
}) {
  const account = await prisma.publishingAccount.findFirst({
    where: { id: input.accountId, userId: input.userId, provider: "PINTEREST" }
  });
  if (!account?.encryptedAccessToken) throw new AppError("PINTEREST_NOT_CONNECTED", "Connect Pinterest first.", 400);

  const token = decryptSecret(account.encryptedAccessToken);
  const response = await fetch("https://api.pinterest.com/v5/pins", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      board_id: input.boardId,
      title: input.title,
      description: input.description,
      link: input.destinationUrl,
      media_source: {
        source_type: "image_url",
        url: input.imageUrl
      }
    })
  });

  if (!response.ok) {
    throw new AppError("PINTEREST_PIN_FAILED", "Pinterest Pin creation failed.", response.status, response.status >= 500 || response.status === 429);
  }

  const data = await response.json() as { id: string; link?: string };
  return {
    pinterestPinId: data.id,
    pinterestPinUrl: `https://www.pinterest.com/pin/${data.id}/`
  };
}


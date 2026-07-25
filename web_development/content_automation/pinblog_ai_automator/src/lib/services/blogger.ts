import { env } from "@/lib/env";
import { AppError } from "@/lib/errors";
import { decryptSecret } from "@/lib/security/crypto";
import { prisma } from "@/lib/prisma";

export function getBloggerOAuthUrl(state: string) {
  const params = new URLSearchParams({
    client_id: env.googleClientId,
    redirect_uri: env.googleRedirectUri,
    response_type: "code",
    access_type: "offline",
    prompt: "consent",
    scope: "https://www.googleapis.com/auth/blogger",
    state
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeGoogleCode(code: string) {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: env.googleClientId,
      client_secret: env.googleClientSecret,
      redirect_uri: env.googleRedirectUri,
      grant_type: "authorization_code"
    })
  });

  if (!response.ok) throw new AppError("BLOGGER_OAUTH_FAILED", "Blogger authorization failed.", 400, true);
  return response.json() as Promise<{ access_token: string; refresh_token?: string; expires_in?: number; scope?: string }>;
}

export async function listBloggerBlogs(accountId: string, userId: string) {
  const account = await prisma.publishingAccount.findFirst({
    where: { id: accountId, userId, provider: "BLOGGER" }
  });
  if (!account?.encryptedAccessToken) throw new AppError("BLOGGER_NOT_CONNECTED", "Connect Blogger first.", 400);

  const token = decryptSecret(account.encryptedAccessToken);
  const response = await fetch("https://www.googleapis.com/blogger/v3/users/self/blogs", {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new AppError("BLOGGER_BLOG_LIST_FAILED", "Unable to load Blogger blogs.", response.status, true);
  const data = await response.json() as { items?: Array<{ id: string; name: string; url: string }> };
  return data.items ?? [];
}

export async function publishToBlogger(input: {
  accountId: string;
  userId: string;
  blogId: string;
  title: string;
  html: string;
  labels: string[];
  isDraft: boolean;
}) {
  const account = await prisma.publishingAccount.findFirst({
    where: { id: input.accountId, userId: input.userId, provider: "BLOGGER" }
  });
  if (!account?.encryptedAccessToken) throw new AppError("BLOGGER_NOT_CONNECTED", "Connect Blogger first.", 400);

  const token = decryptSecret(account.encryptedAccessToken);
  const url = `https://www.googleapis.com/blogger/v3/blogs/${input.blogId}/posts?isDraft=${input.isDraft}`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      kind: "blogger#post",
      title: input.title,
      content: input.html,
      labels: input.labels
    })
  });

  if (!response.ok) {
    throw new AppError("BLOGGER_PUBLISH_FAILED", "Blogger publishing failed.", response.status, response.status >= 500);
  }

  const data = await response.json() as { id: string; url?: string; published?: string };
  return {
    bloggerPostId: data.id,
    bloggerPostUrl: data.url ?? "",
    publishedAt: data.published ? new Date(data.published) : new Date()
  };
}


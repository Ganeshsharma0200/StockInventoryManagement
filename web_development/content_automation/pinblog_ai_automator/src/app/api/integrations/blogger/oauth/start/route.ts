import { ok, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { createOAuthState } from "@/lib/oauth-state";
import { getBloggerOAuthUrl } from "@/lib/services/blogger";

export const GET = route(async () => {
  const user = await requireUser();
  const state = createOAuthState({ userId: user.id, provider: "blogger" });
  return ok({ redirectUrl: getBloggerOAuthUrl(state) });
});


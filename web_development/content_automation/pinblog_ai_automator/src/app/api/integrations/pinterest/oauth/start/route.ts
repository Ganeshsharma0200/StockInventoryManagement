import { ok, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { createOAuthState } from "@/lib/oauth-state";
import { getPinterestOAuthUrl } from "@/lib/services/pinterest";

export const GET = route(async () => {
  const user = await requireUser();
  const state = createOAuthState({ userId: user.id, provider: "pinterest" });
  return ok({ redirectUrl: getPinterestOAuthUrl(state) });
});


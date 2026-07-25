import { ok, route } from "@/lib/api";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const POST = route(async () => {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  return ok({ loggedOut: true });
});


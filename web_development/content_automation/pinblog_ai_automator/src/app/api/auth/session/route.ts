import { ok, route } from "@/lib/api";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const GET = route(async () => {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  return ok({
    user: data.user
      ? {
          id: data.user.id,
          email: data.user.email,
          fullName: data.user.user_metadata?.full_name ?? null
        }
      : null
  });
});


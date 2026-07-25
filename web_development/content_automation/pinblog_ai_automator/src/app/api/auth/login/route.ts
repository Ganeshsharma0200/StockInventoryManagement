import { ok, readJson, route } from "@/lib/api";
import { loginSchema } from "@/lib/validation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";

export const POST = route(async (req) => {
  const body = await readJson(req, loginSchema);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword(body);
  if (error || !data.user?.id || !data.user.email) {
    if (error?.message === "fetch failed") {
      throw new AppError(
        "SUPABASE_UNREACHABLE",
        "Supabase project URL is unreachable. Check NEXT_PUBLIC_SUPABASE_URL in .env, then restart the dev server.",
        400,
        true
      );
    }
    throw new AppError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
  }

  const user = await prisma.user.upsert({
    where: { id: data.user.id },
    update: { email: data.user.email, lastLoginAt: new Date() },
    create: {
      id: data.user.id,
      email: data.user.email,
      fullName: data.user.user_metadata?.full_name ?? data.user.email.split("@")[0],
      settings: { create: {} }
    }
  });

  return ok({ user: { id: user.id, email: user.email, role: user.role } });
});

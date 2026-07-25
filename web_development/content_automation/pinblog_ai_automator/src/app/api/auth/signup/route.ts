import { ok, readJson, route } from "@/lib/api";
import { signupSchema } from "@/lib/validation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";

export const POST = route(async (req) => {
  const body = await readJson(req, signupSchema);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: body.email,
    password: body.password,
    options: { data: { full_name: body.fullName } }
  });
  if (error || !data.user?.id || !data.user.email) {
    if (error?.message === "fetch failed") {
      throw new AppError(
        "SUPABASE_UNREACHABLE",
        "Supabase project URL is unreachable. Check NEXT_PUBLIC_SUPABASE_URL in .env, then restart the dev server.",
        400,
        true
      );
    }
    throw new AppError("SIGNUP_FAILED", error?.message ?? "Signup failed.", 400);
  }

  await prisma.user.upsert({
    where: { id: data.user.id },
    update: { email: data.user.email, fullName: body.fullName },
    create: {
      id: data.user.id,
      email: data.user.email,
      fullName: body.fullName,
      settings: { create: {} }
    }
  });

  return ok({ userId: data.user.id, email: data.user.email }, { status: 201 });
});

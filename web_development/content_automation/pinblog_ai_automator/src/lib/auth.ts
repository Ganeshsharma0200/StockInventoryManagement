import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function requireUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error
  } = await supabase.auth.getUser();

  if (error || !user?.id || !user.email) {
    throw new AppError("UNAUTHENTICATED", "You must be logged in.", 401, false);
  }

  const profile = await prisma.user.upsert({
    where: { id: user.id },
    update: { email: user.email, lastLoginAt: new Date() },
    create: {
      id: user.id,
      email: user.email,
      fullName: user.user_metadata?.full_name ?? user.email.split("@")[0],
      settings: {
        create: {}
      }
    }
  });

  if (profile.accountStatus !== "ACTIVE") {
    throw new AppError("FORBIDDEN", "Your account is not active.", 403, false);
  }

  return profile;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    throw new AppError("FORBIDDEN", "Admin access is required.", 403, false);
  }
  return user;
}

export function requireCronSecret(req: Request) {
  const auth = req.headers.get("authorization")?.replace("Bearer ", "");
  const fallback = req.headers.get("x-cron-secret");
  if (!process.env.CRON_SECRET || (auth !== process.env.CRON_SECRET && fallback !== process.env.CRON_SECRET)) {
    throw new AppError("CRON_UNAUTHORIZED", "Invalid cron secret.", 401, false);
  }
}


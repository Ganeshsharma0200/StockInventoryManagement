import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { env, hasSupabaseEnv } from "@/lib/env";
import { AppError } from "@/lib/errors";

export async function createSupabaseServerClient() {
  if (!hasSupabaseEnv()) {
    throw new AppError(
      "SUPABASE_NOT_CONFIGURED",
      "Supabase environment variables are missing.",
      500,
      false
    );
  }

  const cookieStore = await cookies();

  return createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components cannot set cookies; route handlers can.
        }
      }
    }
  });
}


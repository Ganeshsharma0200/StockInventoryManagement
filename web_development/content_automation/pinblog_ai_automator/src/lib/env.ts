export const env = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  databaseUrl: process.env.DATABASE_URL ?? "",
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  encryptionKey: process.env.APP_ENCRYPTION_KEY ?? "local-development-encryption-key-change-me",
  cronSecret: process.env.CRON_SECRET ?? "",
  geminiDefaultModel: process.env.GEMINI_DEFAULT_MODEL ?? "gemini-2.5-flash",
  googleClientId: process.env.GOOGLE_CLIENT_ID ?? "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
  googleRedirectUri:
    process.env.GOOGLE_OAUTH_REDIRECT_URI ??
    `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/api/integrations/blogger/oauth/callback`,
  pinterestClientId: process.env.PINTEREST_CLIENT_ID ?? "",
  pinterestClientSecret: process.env.PINTEREST_CLIENT_SECRET ?? "",
  pinterestRedirectUri:
    process.env.PINTEREST_OAUTH_REDIRECT_URI ??
    `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/api/integrations/pinterest/oauth/callback`
};

export function hasSupabaseEnv() {
  return Boolean(env.supabaseUrl && env.supabaseAnonKey);
}


import { auth } from "@/lib/auth";

/**
 * Auth.js proxy — protects routes based on authentication state.
 * Uses the `authorized` callback from auth.config.ts to determine access.
 * 
 * Next.js 16 uses proxy.ts (not middleware.ts).
 * Protected routes: /dashboard, /upload, /shorts, /settings, /billing
 * Public routes: /login, /api, static assets
 */
export const proxy = auth;

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api (API routes including auth handlers)
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico (favicon)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};

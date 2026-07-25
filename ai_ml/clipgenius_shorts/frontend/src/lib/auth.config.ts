import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";

/**
 * Auth.js edge-compatible config — used by proxy/middleware.
 * Keep this lightweight (no DB adapters, no heavy imports).
 */
export const authConfig = {
  providers: [Google],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const protectedPaths = ["/dashboard", "/upload", "/shorts", "/settings", "/billing"];
      const isProtected = protectedPaths.some(
        (path) =>
          nextUrl.pathname === path || nextUrl.pathname.startsWith(path + "/")
      );

      if (isProtected) {
        if (isLoggedIn) return true;
        return false; // Redirects to /login
      }

      // Redirect logged-in users away from login page
      if (isLoggedIn && nextUrl.pathname === "/login") {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }

      return true;
    },
  },
} satisfies NextAuthConfig;

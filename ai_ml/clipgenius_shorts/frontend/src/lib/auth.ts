import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

/**
 * Full Auth.js configuration.
 * This file can include DB adapters, extended callbacks, etc.
 * The edge-compatible subset is in auth.config.ts.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  session: { strategy: "jwt" },
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user, account }) {
      // On initial sign-in, attach user data and provider tokens
      if (user && account) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.picture = user.image;
        // Store the Google access token to pass to our FastAPI backend
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        // Google access tokens expire in 3600s
        token.accessTokenExpires = Date.now() + (account.expires_in as number ?? 3600) * 1000;
      }

      // Return previous token if the access token has not expired yet
      if (Date.now() < (token.accessTokenExpires as number ?? 0)) {
        return token;
      }

      // Access token has expired, try to refresh it
      if (token.refreshToken) {
        try {
          const response = await fetch("https://oauth2.googleapis.com/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
              client_id: process.env.AUTH_GOOGLE_ID ?? "",
              client_secret: process.env.AUTH_GOOGLE_SECRET ?? "",
              grant_type: "refresh_token",
              refresh_token: token.refreshToken as string,
            }),
          });
          const refreshed = await response.json();
          if (refreshed.access_token) {
            token.accessToken = refreshed.access_token;
            token.accessTokenExpires = Date.now() + (refreshed.expires_in ?? 3600) * 1000;
          }
        } catch {
          // Refresh failed, user will need to re-login
          token.error = "RefreshAccessTokenError";
        }
      }

      return token;
    },
    async session({ session, token }) {
      // Expose user ID and backend token in the session
      if (session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.name = token.name as string;
        session.user.image = token.picture as string;
      }
      // Expose access token for API calls
      (session as Record<string, unknown>).accessToken = token.accessToken;
      (session as Record<string, unknown>).error = token.error;
      return session;
    },
  },
});

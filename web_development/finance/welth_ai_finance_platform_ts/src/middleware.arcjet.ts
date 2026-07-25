import arcjet, { detectBot, shield, tokenBucket } from "@arcjet/next";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const aj = arcjet({
  key: process.env.ARCJET_KEY!,
  rules: [
    // Shield protects from common attacks (SQL injection, XSS, etc.)
    shield({ mode: "LIVE" }),
    // Detect and block malicious bots
    detectBot({
      mode: "LIVE",
      allow: [
        "CATEGORY:SEARCH_ENGINE", // Allow Google, Bing, etc.
      ],
    }),
    // Rate limiting: 5 tokens per 10 seconds
    tokenBucket({
      mode: "LIVE",
      refillRate: 5,
      interval: 10,
      capacity: 10,
    }),
  ],
});

export async function middleware(request: NextRequest) {
  // Skip protection for static assets
  if (
    request.nextUrl.pathname.startsWith("/_next") ||
    request.nextUrl.pathname.startsWith("/public")
  ) {
    return NextResponse.next();
  }

  // Protect API routes with Arcjet
  if (request.nextUrl.pathname.startsWith("/api")) {
    const decision = await aj.protect(request, { requested: 5 });

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        return NextResponse.json(
          { error: "Too many requests. Please try again later." },
          { status: 429 }
        );
      } else if (decision.reason.isBot()) {
        return NextResponse.json(
          { error: "Bot activity detected" },
          { status: 403 }
        );
      } else {
        return NextResponse.json(
          { error: "Request forbidden" },
          { status: 403 }
        );
      }
    }

    // Check for hosting IPs (potential bots)
    if (decision.ip.isHosting()) {
      return NextResponse.json(
        { error: "Requests from hosting services are not allowed" },
        { status: 403 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Apply middleware to all routes except static files
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};

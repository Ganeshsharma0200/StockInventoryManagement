import arcjet, { detectBot, shield, tokenBucket } from "@arcjet/next";
import { NextRequest, NextResponse } from "next/server";

const aj = arcjet({
  key: process.env.ARCJET_KEY!,
  rules: [
    shield({ mode: "LIVE" }),
    detectBot({
      mode: "LIVE",
      allow: ["CATEGORY:SEARCH_ENGINE"],
    }),
    tokenBucket({
      mode: "LIVE",
      refillRate: 10,
      interval: 60,
      capacity: 30,
    }),
  ],
});

export async function GET(request: NextRequest) {
  const decision = await aj.protect(request, { requested: 1 });

  if (decision.isDenied()) {
    return NextResponse.json(
      { error: "Request denied" },
      { status: decision.reason.isRateLimit() ? 429 : 403 }
    );
  }

  const organization = (decision.ip as any)?.asn?.organization || "Unknown";

  return NextResponse.json({
    status: "ok",
    message: "API endpoint is protected by Arcjet",
    ip: organization,
  });
}

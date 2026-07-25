import { NextResponse } from "next/server";
import { ZodError, type ZodSchema } from "zod";
import { AppError, normalizeError } from "@/lib/errors";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ ok: true, data }, init);
}

export function fail(error: unknown, correlationId = crypto.randomUUID()) {
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Request validation failed.",
          retryable: false,
          correlationId,
          details: error.flatten()
        }
      },
      { status: 400 }
    );
  }

  const normalized = normalizeError(error);
  return NextResponse.json(
    {
      ok: false,
      error: {
        code: normalized.code,
        message: normalized.message,
        retryable: normalized.retryable,
        correlationId
      }
    },
    { status: normalized.status }
  );
}

export async function readJson<T>(req: Request, schema: ZodSchema<T>) {
  const body = await req.json().catch(() => {
    throw new AppError("INVALID_JSON", "Request body must be valid JSON.", 400, false);
  });
  return schema.parse(body);
}

export function route(handler: (req: Request, ctx?: unknown) => Promise<Response>) {
  return async (req: Request, ctx?: unknown) => {
    const correlationId = crypto.randomUUID();
    try {
      return await handler(req, ctx);
    } catch (error) {
      console.error("api_error", { correlationId, error });
      return fail(error, correlationId);
    }
  };
}


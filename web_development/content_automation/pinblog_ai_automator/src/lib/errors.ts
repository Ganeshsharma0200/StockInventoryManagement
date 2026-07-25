export class AppError extends Error {
  code: string;
  status: number;
  retryable: boolean;
  details?: unknown;

  constructor(code: string, message: string, status = 400, retryable = false, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.retryable = retryable;
    this.details = details;
  }
}

export function normalizeError(error: unknown) {
  if (error instanceof AppError) {
    return {
      code: error.code,
      message: error.message,
      status: error.status,
      retryable: error.retryable,
      details: error.details
    };
  }

  const message = error instanceof Error ? error.message : "Unexpected server error.";
  return {
    code: "INTERNAL_ERROR",
    message,
    status: 500,
    retryable: true,
    details: undefined
  };
}


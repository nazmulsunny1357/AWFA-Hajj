import { NextResponse } from "next/server";

type ApiPayload = Record<string, unknown>;

function json(
  status: number,
  body: ApiPayload,
  headers?: HeadersInit,
): NextResponse {
  return NextResponse.json(body, { status, headers });
}

export function ok(
  data: unknown = null,
  status = 200,
  headers?: HeadersInit,
): NextResponse {
  return json(status, { success: true, data }, headers);
}

export function badRequest(message = "Bad request"): NextResponse {
  return json(400, { success: false, error: message });
}

export function notFound(message = "Not found"): NextResponse {
  return json(404, { success: false, error: message });
}

export function unauthorized(message = "Unauthorized"): NextResponse {
  return json(401, { success: false, error: message });
}

export function tooMany(
  message = "Too many requests",
  retryAfterSeconds?: number,
): NextResponse {
  const headers =
    retryAfterSeconds !== undefined
      ? { "Retry-After": String(Math.max(0, retryAfterSeconds)) }
      : undefined;

  return json(429, { success: false, error: message }, headers);
}

export function serverError(message = "Internal server error"): NextResponse {
  return json(500, { success: false, error: message });
}

import { NextRequest } from "next/server";
import { badRequest, unauthorized } from "@/lib/apiResponse";
import { ADMIN_SESSION_COOKIE, verifyAdminToken } from "@/lib/adminAuth";

const MAX_JSON_BODY_BYTES = 64 * 1024;

export async function authenticateAdmin(request: NextRequest) {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const admin = token ? await verifyAdminToken(token) : null;
  return admin ? null : unauthorized("অনুমতি নেই");
}

export type AdminJsonBody =
  { kind: "ok"; value: unknown } | { kind: "too-large" } | { kind: "invalid" };

export async function readAdminJsonBody(
  request: Request,
): Promise<AdminJsonBody> {
  if (
    request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !==
    "application/json"
  ) {
    return { kind: "invalid" };
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength)) {
      return { kind: "invalid" };
    }
    if (Number(contentLength) > MAX_JSON_BODY_BYTES) {
      return { kind: "too-large" };
    }
  }

  if (!request.body) {
    return { kind: "invalid" };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }

      totalBytes += value.byteLength;
      if (totalBytes > MAX_JSON_BODY_BYTES) {
        await reader.cancel();
        return { kind: "too-large" };
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return { kind: "ok", value: JSON.parse(new TextDecoder().decode(body)) };
  } catch {
    return { kind: "invalid" };
  }
}

export function adminJsonBodyError(
  body: Exclude<AdminJsonBody, { kind: "ok" }>,
) {
  if (body.kind === "too-large") {
    return Response.json(
      { success: false, error: "অনুরোধের তথ্যের আকার সীমা ছাড়িয়েছে" },
      { status: 413 },
    );
  }
  return badRequest("অনুরোধের তথ্য সঠিক নয়");
}

export function parsePageParams(searchParams: URLSearchParams) {
  const page = Number(searchParams.get("page") ?? "1");
  const pageSize = Number(searchParams.get("pageSize") ?? "20");
  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(pageSize) ||
    pageSize < 1 ||
    pageSize > 100
  ) {
    return null;
  }

  return { page, pageSize };
}

export function notFoundResponse() {
  return Response.json(
    { success: false, error: "তথ্যটি পাওয়া যায়নি" },
    { status: 404 },
  );
}

export function conflictResponse() {
  return Response.json(
    { success: false, error: "এই তথ্যটি আগে থেকেই রয়েছে" },
    { status: 409 },
  );
}

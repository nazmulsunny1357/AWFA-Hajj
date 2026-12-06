import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import {
  badRequest,
  ok,
  serverError,
  tooMany,
  unauthorized,
} from "@/lib/apiResponse";
import { ADMIN_SESSION_COOKIE, createAdminToken } from "@/lib/adminAuth";
import { connectToDatabase } from "@/lib/db";
import { rateLimit } from "@/lib/rateLimit";
import Admin from "@/models/admin";
import { adminLoginSchema } from "@/validators/admin";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 8 * 1024;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const SESSION_DURATION_SECONDS = 12 * 60 * 60;

type JsonBodyResult =
  { kind: "ok"; value: unknown } | { kind: "too-large" } | { kind: "invalid" };

async function readJsonBody(request: Request): Promise<JsonBodyResult> {
  const contentType = request.headers.get("content-type");
  if (contentType?.split(";")[0]?.trim().toLowerCase() !== "application/json") {
    return { kind: "invalid" };
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength)) {
      return { kind: "invalid" };
    }
    if (Number(contentLength) > MAX_BODY_BYTES) {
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
      if (totalBytes > MAX_BODY_BYTES) {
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

export async function POST(request: Request) {
  try {
    const limit = await rateLimit(request, "/api/admin/login", {
      limit: 5,
      windowMs: RATE_LIMIT_WINDOW_MS,
    });
    if (!limit.allowed) {
      return tooMany(
        "অনেকবার চেষ্টা করা হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।",
        Math.ceil((limit.resetAt - Date.now()) / 1000),
      );
    }

    const body = await readJsonBody(request);
    if (body.kind === "too-large") {
      return NextResponse.json(
        { success: false, error: "অনুরোধের তথ্যের আকার সীমা ছাড়িয়েছে" },
        { status: 413 },
      );
    }
    if (body.kind === "invalid") {
      return badRequest("অনুরোধের তথ্য সঠিক নয়");
    }

    const parsed = adminLoginSchema.safeParse(body.value);
    if (!parsed.success) {
      return badRequest("ইমেইল অথবা পাসওয়ার্ড সঠিক নয়");
    }

    await connectToDatabase();
    const admin = await Admin.findOne({ email: parsed.data.email }).select(
      "+passwordHash",
    );
    if (
      !admin ||
      !admin.isActive ||
      !(await bcrypt.compare(parsed.data.password, admin.passwordHash))
    ) {
      return unauthorized("ইমেইল অথবা পাসওয়ার্ড সঠিক নয়");
    }

    const session = {
      id: admin._id.toString(),
      email: admin.email,
      name: admin.name,
      role: admin.role,
    } satisfies Parameters<typeof createAdminToken>[0];
    const token = await createAdminToken(session);

    admin.lastLoginAt = new Date();
    await admin.save();

    const response = ok({ admin: session });
    response.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DURATION_SECONDS,
    });
    return response;
  } catch (error) {
    console.error("Failed to log in admin", error);
    return serverError("সার্ভারে সমস্যা হয়েছে");
  }
}

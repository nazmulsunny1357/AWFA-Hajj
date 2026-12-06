import { NextRequest } from "next/server";
import { ok, serverError, unauthorized } from "@/lib/apiResponse";
import { ADMIN_SESSION_COOKIE, verifyAdminToken } from "@/lib/adminAuth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    const admin = token ? await verifyAdminToken(token) : null;
    if (!admin) {
      return unauthorized("অনুমতি নেই");
    }

    return ok({ admin });
  } catch (error) {
    console.error("Failed to read admin session", error);
    return serverError("সার্ভারে সমস্যা হয়েছে");
  }
}

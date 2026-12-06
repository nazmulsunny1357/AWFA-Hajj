import { ok, serverError } from "@/lib/apiResponse";
import { getActiveMembers } from "@/services/memberService";

export const dynamic = "force-dynamic";

const cacheHeaders = {
  "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
};

export async function GET() {
  try {
    return ok(await getActiveMembers(), 200, cacheHeaders);
  } catch (error) {
    console.error("GET /api/members failed", error);
    return serverError();
  }
}

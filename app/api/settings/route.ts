import { ok, serverError } from "@/lib/apiResponse";
import { getSiteSettings } from "@/services/settingService";

export const dynamic = "force-dynamic";

const cacheHeaders = {
  "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
};

export async function GET() {
  try {
    return ok(await getSiteSettings(), 200, cacheHeaders);
  } catch (error) {
    console.error("GET /api/settings failed", error);
    return serverError();
  }
}

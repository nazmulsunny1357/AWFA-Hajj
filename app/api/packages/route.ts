import { ok, serverError } from "@/lib/apiResponse";
import { getActivePackages } from "@/services/packageService";

export const dynamic = "force-dynamic";

const cacheHeaders = {
  "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
};

export async function GET() {
  try {
    return ok(await getActivePackages(), 200, cacheHeaders);
  } catch (error) {
    console.error("GET /api/packages failed", error);
    return serverError();
  }
}

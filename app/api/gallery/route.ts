import { ok, serverError } from "@/lib/apiResponse";
import { getActiveGalleryItems } from "@/services/galleryService";

export const dynamic = "force-dynamic";

const cacheHeaders = {
  "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
};

export async function GET() {
  try {
    return ok(await getActiveGalleryItems(), 200, cacheHeaders);
  } catch (error) {
    console.error("GET /api/gallery failed", error);
    return serverError();
  }
}

import { badRequest, ok, serverError } from "@/lib/apiResponse";
import { getActiveGuides } from "@/services/guideService";
import { objectIdSchema } from "@/validators/common";

export const dynamic = "force-dynamic";

const cacheHeaders = {
  "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
};

export async function GET(request: Request) {
  const packageId = new URL(request.url).searchParams.get("packageId");
  const parsedPackageId =
    packageId === null ? undefined : objectIdSchema.safeParse(packageId);

  if (parsedPackageId && !parsedPackageId.success) {
    return badRequest("Invalid package ID");
  }

  try {
    const guides = await getActiveGuides(parsedPackageId?.data);
    return ok(guides, 200, cacheHeaders);
  } catch (error) {
    console.error("GET /api/guides failed", error);
    return serverError();
  }
}

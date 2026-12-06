import { badRequest, notFound, ok, serverError } from "@/lib/apiResponse";
import { getActivePackageById } from "@/services/packageService";
import { objectIdSchema } from "@/validators/common";

export const dynamic = "force-dynamic";

const cacheHeaders = {
  "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const parsedId = objectIdSchema.safeParse(id);

  if (!parsedId.success) {
    return badRequest("Invalid package ID");
  }

  try {
    const pkg = await getActivePackageById(parsedId.data);
    return pkg ? ok(pkg, 200, cacheHeaders) : notFound("Package not found");
  } catch (error) {
    console.error("GET /api/packages/[id] failed", error);
    return serverError();
  }
}

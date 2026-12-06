import { NextRequest } from "next/server";
import { badRequest, serverError } from "@/lib/apiResponse";
import {
  adminJsonBodyError,
  authenticateAdmin,
  parsePageParams,
  readAdminJsonBody,
} from "@/lib/adminApi";
import {
  ADMIN_RESOURCES,
  createAdminResource,
  isAdminResource,
  listAdminResource,
} from "@/lib/adminResources";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ resource: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const authError = await authenticateAdmin(request);
    if (authError) return authError;

    const { resource } = await context.params;
    if (!isAdminResource(resource)) {
      return badRequest(
        `অজানা রিসোর্স। গ্রহণযোগ্য: ${ADMIN_RESOURCES.join(", ")}`,
      );
    }

    const pagination = parsePageParams(request.nextUrl.searchParams);
    if (!pagination) return badRequest("পৃষ্ঠা বা পৃষ্ঠার আকার সঠিক নয়");

    return await listAdminResource(
      resource,
      pagination.page,
      pagination.pageSize,
    );
  } catch (error) {
    console.error("Failed to list admin resource", error);
    return serverError("সার্ভারে সমস্যা হয়েছে");
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const authError = await authenticateAdmin(request);
    if (authError) return authError;

    const { resource } = await context.params;
    if (!isAdminResource(resource)) {
      return badRequest("রিসোর্সটি সঠিক নয়");
    }

    const body = await readAdminJsonBody(request);
    if (body.kind !== "ok") return adminJsonBodyError(body);

    return await createAdminResource(resource, body.value);
  } catch (error) {
    console.error("Failed to create admin resource", error);
    return serverError("সার্ভারে সমস্যা হয়েছে");
  }
}

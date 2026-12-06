import { NextRequest } from "next/server";
import { badRequest, serverError } from "@/lib/apiResponse";
import {
  adminJsonBodyError,
  authenticateAdmin,
  notFoundResponse,
  readAdminJsonBody,
} from "@/lib/adminApi";
import { objectIdSchema } from "@/validators/common";
import {
  deleteAdminResource,
  getAdminResource,
  isAdminResource,
  updateAdminResource,
  validateResourceId,
} from "@/lib/adminResources";
import { inquiryAdminUpdateSchema } from "@/validators/admin-inquiry";
import Inquiry from "@/models/inquiry";
import { connectToDatabase } from "@/lib/db";
import { ok } from "@/lib/apiResponse";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ resource: string; id: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const authError = await authenticateAdmin(request);
    if (authError) return authError;

    const { resource, id } = await context.params;
    if (resource === "inquiries") {
      if (!objectIdSchema.safeParse(id).success)
        return badRequest("আইডি সঠিক নয়");
      await connectToDatabase();
      const inquiry = await Inquiry.findById(id)
        .populate("guideId", "name")
        .populate("packageId", "title")
        .lean();
      return inquiry ? ok({ item: inquiry }) : notFoundResponse();
    }

    if (!isAdminResource(resource)) return notFoundResponse();
    if (!validateResourceId(id)) return badRequest("আইডি সঠিক নয়");
    return await getAdminResource(resource, id);
  } catch (error) {
    console.error("Failed to read admin resource", error);
    return serverError("সার্ভারে সমস্যা হয়েছে");
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const authError = await authenticateAdmin(request);
    if (authError) return authError;

    const { resource, id } = await context.params;
    if (resource !== "inquiries" && !isAdminResource(resource)) {
      return notFoundResponse();
    }
    if (!validateResourceId(id)) return badRequest("আইডি সঠিক নয়");

    const body = await readAdminJsonBody(request);
    if (body.kind !== "ok") return adminJsonBodyError(body);

    if (resource === "inquiries") {
      const parsed = inquiryAdminUpdateSchema.safeParse(body.value);
      if (!parsed.success) return badRequest("প্রদত্ত তথ্য সঠিক নয়");
      await connectToDatabase();
      const inquiry = await Inquiry.findById(id);
      if (!inquiry) return notFoundResponse();
      if (parsed.data.status !== undefined) inquiry.status = parsed.data.status;
      if (parsed.data.notes !== undefined) inquiry.notes = parsed.data.notes;
      await inquiry.save();
      return ok({ item: inquiry.toObject() });
    }

    return await updateAdminResource(resource, id, body.value);
  } catch (error) {
    console.error("Failed to update admin resource", error);
    return serverError("সার্ভারে সমস্যা হয়েছে");
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const authError = await authenticateAdmin(request);
    if (authError) return authError;

    const { resource, id } = await context.params;
    if (!isAdminResource(resource)) return notFoundResponse();
    if (!validateResourceId(id)) return badRequest("আইডি সঠিক নয়");
    return await deleteAdminResource(resource, id);
  } catch (error) {
    console.error("Failed to delete admin resource", error);
    return serverError("সার্ভারে সমস্যা হয়েছে");
  }
}

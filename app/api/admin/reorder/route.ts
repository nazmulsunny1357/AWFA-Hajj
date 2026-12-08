import { NextRequest } from "next/server";
import {
  ORDERABLE_ADMIN_RESOURCES,
  reorderAdminResource,
} from "@/lib/adminResources";
import {
  adminJsonBodyError,
  authenticateAdmin,
  readAdminJsonBody,
} from "@/lib/adminApi";
import { badRequest, serverError } from "@/lib/apiResponse";
import { objectIdSchema } from "@/validators/common";
import { z } from "zod";

export const runtime = "nodejs";

const reorderSchema = z
  .object({
    resource: z.enum(ORDERABLE_ADMIN_RESOURCES),
    ids: z.array(objectIdSchema).min(1).max(100),
    offset: z.number().int().min(0),
  })
  .refine((value) => new Set(value.ids).size === value.ids.length);

export async function POST(request: NextRequest) {
  try {
    const authError = await authenticateAdmin(request);
    if (authError) return authError;

    const body = await readAdminJsonBody(request);
    if (body.kind !== "ok") return adminJsonBodyError(body);
    const parsed = reorderSchema.safeParse(body.value);
    if (!parsed.success) return badRequest("তালিকার ক্রম সঠিক নয়");

    return await reorderAdminResource(
      parsed.data.resource,
      parsed.data.ids,
      parsed.data.offset,
    );
  } catch (error) {
    console.error("Failed to reorder admin resource", error);
    return serverError("সার্ভারে সমস্যা হয়েছে");
  }
}

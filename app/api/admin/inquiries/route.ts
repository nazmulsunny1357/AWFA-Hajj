import { NextRequest } from "next/server";
import { badRequest, ok, serverError } from "@/lib/apiResponse";
import {
  adminJsonBodyError,
  authenticateAdmin,
  readAdminJsonBody,
} from "@/lib/adminApi";
import { connectToDatabase } from "@/lib/db";
import Inquiry from "@/models/inquiry";
import {
  inquiryAdminUpdateSchema,
  inquiryListQuerySchema,
} from "@/validators/admin-inquiry";
import { objectIdSchema } from "@/validators/common";

export const runtime = "nodejs";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  try {
    const authError = await authenticateAdmin(request);
    if (authError) return authError;

    const parsedQuery = inquiryListQuerySchema.safeParse(
      Object.fromEntries(request.nextUrl.searchParams),
    );
    if (!parsedQuery.success) return badRequest("অনুসন্ধানের ফিল্টার সঠিক নয়");

    const {
      search,
      status,
      guide,
      package: packageId,
      source,
      page,
      pageSize,
    } = parsedQuery.data;
    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;
    if (guide) filter.guideId = guide;
    if (packageId) filter.packageId = packageId;
    if (source) filter.source = source;
    if (search) {
      const expression = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { name: expression },
        { phone: expression },
        { message: expression },
        { notes: expression },
      ];
    }

    await connectToDatabase();
    const [items, total] = await Promise.all([
      Inquiry.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .populate("guideId", "name")
        .populate("packageId", "title")
        .lean(),
      Inquiry.countDocuments(filter),
    ]);

    return ok({
      items,
      page,
      pageSize,
      total,
      pages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    console.error("Failed to list admin inquiries", error);
    return serverError("সার্ভারে সমস্যা হয়েছে");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const authError = await authenticateAdmin(request);
    if (authError) return authError;

    const body = await readAdminJsonBody(request);
    if (body.kind !== "ok") return adminJsonBodyError(body);

    const payload =
      typeof body.value === "object" && body.value !== null ? body.value : null;
    if (!payload || !("id" in payload)) {
      return badRequest("অনুসন্ধানের আইডি প্রয়োজন");
    }
    const id = objectIdSchema.safeParse(payload.id);
    const update = inquiryAdminUpdateSchema.safeParse(
      Object.fromEntries(
        Object.entries(payload).filter(([key]) => key !== "id"),
      ),
    );
    if (!id.success || !update.success) {
      return badRequest("প্রদত্ত তথ্য সঠিক নয়");
    }

    await connectToDatabase();
    const inquiry = await Inquiry.findById(id.data);
    if (!inquiry) {
      return Response.json(
        { success: false, error: "অনুসন্ধিটি পাওয়া যায়নি" },
        { status: 404 },
      );
    }

    if (update.data.status !== undefined) inquiry.status = update.data.status;
    if (update.data.notes !== undefined) inquiry.notes = update.data.notes;
    await inquiry.save();
    return ok({ item: inquiry.toObject() });
  } catch (error) {
    console.error("Failed to update admin inquiry", error);
    return serverError("সার্ভারে সমস্যা হয়েছে");
  }
}

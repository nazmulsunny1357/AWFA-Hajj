import { NextRequest } from "next/server";
import { badRequest, serverError } from "@/lib/apiResponse";
import { authenticateAdmin } from "@/lib/adminApi";
import { connectToDatabase } from "@/lib/db";
import Inquiry from "@/models/inquiry";
import { inquiryListQuerySchema } from "@/validators/admin-inquiry";

export const runtime = "nodejs";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function csvCell(value: unknown) {
  let text = value == null ? "" : String(value);
  if (/^[\s]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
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
    const inquiries = await Inquiry.find(filter)
      .sort({ createdAt: -1 })
      .populate("guideId", "name")
      .populate("packageId", "title")
      .lean();

    const rows = [
      [
        "নাম",
        "ফোন",
        "প্যাকেজ",
        "গাইড",
        "যাত্রী",
        "উৎস",
        "অবস্থা",
        "বার্তা",
        "নোট",
        "তৈরির তারিখ",
      ],
      ...inquiries.map((inquiry) => [
        inquiry.name,
        inquiry.phone,
        typeof inquiry.packageId === "object" && inquiry.packageId !== null
          ? "title" in inquiry.packageId
            ? inquiry.packageId.title
            : ""
          : "",
        typeof inquiry.guideId === "object" && inquiry.guideId !== null
          ? "name" in inquiry.guideId
            ? inquiry.guideId.name
            : ""
          : "",
        inquiry.travelers,
        inquiry.source,
        inquiry.status,
        inquiry.message,
        inquiry.notes,
        inquiry.createdAt.toISOString(),
      ]),
    ];

    const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="inquiries.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Failed to export admin inquiries", error);
    return serverError("সার্ভারে সমস্যা হয়েছে");
  }
}

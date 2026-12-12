import { NextResponse } from "next/server";
import { badRequest, ok, serverError, tooMany } from "@/lib/apiResponse";
import { sendInquiryNotification } from "@/lib/inquiryNotification";
import { rateLimit } from "@/lib/rateLimit";
import Guide from "@/models/guide";
import Inquiry from "@/models/inquiry";
import Package from "@/models/package";
import { inquirySubmissionSchema } from "@/validators/inquiry-submission";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 16 * 1024;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;

type BodyReadResult =
  { kind: "ok"; text: string } | { kind: "too-large" } | { kind: "invalid" };

async function readRequestBody(request: Request): Promise<BodyReadResult> {
  const contentLength = request.headers.get("content-length");

  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength)) {
      return { kind: "invalid" };
    }

    if (Number(contentLength) > MAX_BODY_BYTES) {
      return { kind: "too-large" };
    }
  }

  if (!request.body) {
    return { kind: "invalid" };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }

      totalBytes += value.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        await reader.cancel();
        return { kind: "too-large" };
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return { kind: "ok", text: new TextDecoder().decode(body) };
}

export async function POST(request: Request) {
  try {
    const bodyResult = await readRequestBody(request);
    if (bodyResult.kind === "too-large") {
      return NextResponse.json(
        { success: false, error: "অনুরোধের তথ্যের আকার সীমা ছাড়িয়েছে" },
        { status: 413 },
      );
    }
    if (bodyResult.kind === "invalid") {
      return badRequest("অনুরোধের তথ্য সঠিক নয়");
    }

    const limit = await rateLimit(request, "/api/inquiries", {
      limit: 5,
      windowMs: RATE_LIMIT_WINDOW_MS,
    });
    if (!limit.allowed) {
      const retryAfterSeconds = Math.ceil((limit.resetAt - Date.now()) / 1000);
      return tooMany(
        "অনেক অনুরোধ করা হয়েছে। পরে আবার চেষ্টা করুন।",
        retryAfterSeconds,
      );
    }

    let payload: unknown;
    try {
      payload = JSON.parse(bodyResult.text);
    } catch {
      return badRequest("অনুরোধের তথ্য বৈধ JSON নয়");
    }

    const parsed = inquirySubmissionSchema.safeParse(payload);
    if (!parsed.success) {
      return badRequest("প্রদত্ত তথ্য সঠিক নয়");
    }

    const { website, ...input } = parsed.data;
    if (website) {
      return badRequest("অনুরোধটি প্রক্রিয়া করা যায়নি");
    }

    let packageTitle = "নির্বাচন করা হয়নি";
    let guideName =
      input.guidePreference === "any" ? "যেকোনো গাইড" : "নির্বাচন করা হয়নি";

    if (input.packageId) {
      const packageRecord = await Package.findById(input.packageId)
        .select("isActive seatsTotal seatsLeft title")
        .lean();

      if (!packageRecord) {
        return NextResponse.json(
          { success: false, error: "প্যাকেজটি পাওয়া যায়নি" },
          { status: 404 },
        );
      }
      if (!packageRecord.isActive) {
        return NextResponse.json(
          { success: false, error: "প্যাকেজটি বর্তমানে সক্রিয় নয়" },
          { status: 409 },
        );
      }
      if (
        typeof packageRecord.seatsTotal === "number" &&
        typeof packageRecord.seatsLeft === "number" &&
        input.travelers > packageRecord.seatsLeft
      ) {
        return NextResponse.json(
          { success: false, error: "প্যাকেজে পর্যাপ্ত আসন নেই" },
          { status: 409 },
        );
      }
      packageTitle = packageRecord.title;
    }

    if (input.guideId) {
      const guide = await Guide.findById(input.guideId)
        .select("capacity isActive name")
        .lean();

      if (!guide) {
        return NextResponse.json(
          { success: false, error: "গাইডকে পাওয়া যায়নি" },
          { status: 404 },
        );
      }
      if (!guide.isActive) {
        return NextResponse.json(
          { success: false, error: "গাইড বর্তমানে সক্রিয় নয়" },
          { status: 409 },
        );
      }
      guideName = guide.name;

      const [guideBookings] = await Inquiry.aggregate<{ travelers: number }>([
        {
          $match: {
            guideId: guide._id,
            status: { $ne: "cancelled" },
          },
        },
        { $group: { _id: null, travelers: { $sum: "$travelers" } } },
      ]);

      if ((guideBookings?.travelers ?? 0) + input.travelers > guide.capacity) {
        return NextResponse.json(
          { success: false, error: "গাইডের পর্যাপ্ত সক্ষমতা নেই" },
          { status: 409 },
        );
      }
    }

    const inquiry = await Inquiry.create(input);
    await sendInquiryNotification({
      name: input.name,
      phone: input.phone,
      packageTitle,
      guideName,
    });

    return ok({ id: inquiry._id.toString() }, 201);
  } catch (error) {
    console.error("Failed to create inquiry", error);
    return serverError();
  }
}

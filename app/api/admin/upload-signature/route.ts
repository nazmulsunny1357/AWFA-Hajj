import { createHash } from "node:crypto";
import { NextRequest } from "next/server";
import { badRequest, serverError } from "@/lib/apiResponse";
import {
  adminJsonBodyError,
  authenticateAdmin,
  readAdminJsonBody,
} from "@/lib/adminApi";
import { adminUploadSchema } from "@/validators/admin-upload";

export const runtime = "nodejs";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_FORMATS = "jpg,png,webp";
const ASSET_FOLDER = "awfa-hajj";

export async function POST(request: NextRequest) {
  try {
    const authError = await authenticateAdmin(request);
    if (authError) return authError;

    const body = await readAdminJsonBody(request);
    if (body.kind !== "ok") return adminJsonBodyError(body);

    const parsed = adminUploadSchema.safeParse(body.value);
    if (!parsed.success || parsed.data.size > MAX_UPLOAD_BYTES) {
      return badRequest(
        "শুধু JPG, PNG বা WebP ছবি (সর্বোচ্চ ৫ এমবি) আপলোড করা যাবে",
      );
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;
    if (!cloudName || !apiKey || !apiSecret || !uploadPreset) {
      console.error("Cloudinary signed upload configuration is incomplete");
      return serverError("আপলোড সেবা বর্তমানে প্রস্তুত নয়");
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const parameters = {
      allowed_formats: ALLOWED_FORMATS,
      asset_folder: ASSET_FOLDER,
      timestamp: String(timestamp),
      upload_preset: uploadPreset,
    };
    const signatureBase = Object.entries(parameters)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, value]) => `${key}=${value}`)
      .join("&");
    const signature = createHash("sha1")
      .update(`${signatureBase}${apiSecret}`)
      .digest("hex");

    return Response.json({
      success: true,
      data: {
        cloudName,
        apiKey,
        timestamp,
        signature,
        uploadPreset,
        assetFolder: ASSET_FOLDER,
        allowedFormats: ALLOWED_FORMATS.split(","),
        maxBytes: MAX_UPLOAD_BYTES,
      },
    });
  } catch (error) {
    console.error("Failed to create Cloudinary upload signature", error);
    return serverError("সার্ভারে সমস্যা হয়েছে");
  }
}

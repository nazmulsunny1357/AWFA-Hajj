"use client";

import { useRef, useState, type ChangeEvent } from "react";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 1600;

type UploadSignature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  uploadPreset: string;
  assetFolder: string;
  allowedFormats: string[];
  maxBytes: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function uploadError(value: unknown): string {
  return isRecord(value) && typeof value.error === "string"
    ? value.error
    : "ছবি আপলোড করা যায়নি। আবার চেষ্টা করুন।";
}

function parseSignature(value: unknown): UploadSignature {
  const data = isRecord(value) && isRecord(value.data) ? value.data : null;
  if (
    !data ||
    typeof data.cloudName !== "string" ||
    typeof data.apiKey !== "string" ||
    typeof data.timestamp !== "number" ||
    typeof data.signature !== "string" ||
    typeof data.uploadPreset !== "string" ||
    typeof data.assetFolder !== "string" ||
    !Array.isArray(data.allowedFormats) ||
    !data.allowedFormats.every((format) => typeof format === "string") ||
    typeof data.maxBytes !== "number"
  ) {
    throw new Error("ছবি আপলোড করা যায়নি। আবার চেষ্টা করুন।");
  }
  return {
    cloudName: data.cloudName,
    apiKey: data.apiKey,
    timestamp: data.timestamp,
    signature: data.signature,
    uploadPreset: data.uploadPreset,
    assetFolder: data.assetFolder,
    allowedFormats: data.allowedFormats,
    maxBytes: data.maxBytes,
  };
}

function imageDimensions(image: HTMLImageElement): [number, number] {
  const scale = Math.min(
    1,
    MAX_IMAGE_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight),
  );
  return [
    Math.max(1, Math.round(image.naturalWidth * scale)),
    Math.max(1, Math.round(image.naturalHeight * scale)),
  ];
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("ছবিটি খোলা যায়নি। অন্য ছবি বাছাই করুন।"));
    };
    image.src = objectUrl;
  });
}

function canvasBlob(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("ছবিটি প্রস্তুত করা যায়নি। আবার চেষ্টা করুন।"));
      },
      "image/jpeg",
      quality,
    );
  });
}

async function compressImage(file: File): Promise<Blob> {
  const image = await loadImage(file);
  const [width, height] = imageDimensions(image);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("ছবিটি প্রস্তুত করা যায়নি।");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);

  for (const quality of [0.82, 0.7, 0.58, 0.46]) {
    const blob = await canvasBlob(canvas, quality);
    if (blob.size <= MAX_UPLOAD_BYTES) return blob;
  }
  throw new Error("ছবির আকার ৫ এমবির মধ্যে আনা যায়নি। ছোট ছবি বাছাই করুন।");
}

async function uploadImage(file: File): Promise<string> {
  const image = await compressImage(file);
  let signatureResponse: Response;
  try {
    signatureResponse = await fetch("/api/admin/upload-signature", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contentType: image.type, size: image.size }),
    });
  } catch {
    throw new Error("ছবি আপলোড করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।");
  }
  const signatureBody: unknown = await signatureResponse
    .json()
    .catch(() => null);
  if (!signatureResponse.ok) throw new Error(uploadError(signatureBody));
  const signature = parseSignature(signatureBody);
  if (image.size > signature.maxBytes) {
    throw new Error("ছবির আকার ৫ এমবির বেশি।");
  }

  const formData = new FormData();
  formData.append("file", image, "awfa-image.jpg");
  formData.append("api_key", signature.apiKey);
  formData.append("timestamp", String(signature.timestamp));
  formData.append("signature", signature.signature);
  formData.append("upload_preset", signature.uploadPreset);
  formData.append("asset_folder", signature.assetFolder);
  formData.append("allowed_formats", signature.allowedFormats.join(","));

  let response: Response;
  try {
    response = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(signature.cloudName)}/image/upload`,
      { method: "POST", body: formData },
    );
  } catch {
    throw new Error("ছবি আপলোড করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।");
  }

  const body: unknown = await response.json().catch(() => null);
  const secureUrl =
    isRecord(body) && typeof body.secure_url === "string"
      ? body.secure_url
      : "";
  if (!response.ok || !secureUrl) {
    throw new Error("ছবি আপলোড করা যায়নি। আবার চেষ্টা করুন।");
  }
  let uploadedUrl: URL;
  try {
    uploadedUrl = new URL(secureUrl);
  } catch {
    throw new Error("ছবির নিরাপদ ঠিকানা পাওয়া যায়নি। আবার চেষ্টা করুন।");
  }
  if (
    uploadedUrl.protocol !== "https:" ||
    uploadedUrl.hostname !== "res.cloudinary.com"
  ) {
    throw new Error("ছবির নিরাপদ ঠিকানা পাওয়া যায়নি। আবার চেষ্টা করুন।");
  }
  return uploadedUrl.toString();
}

export default function ImageUpload({
  id,
  value,
  error,
  onChange,
}: {
  id: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadErrorMessage, setUploadErrorMessage] = useState("");

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setUploadErrorMessage("শুধু JPG, PNG বা WebP ছবি বাছাই করুন।");
      return;
    }

    setUploading(true);
    setUploadErrorMessage("");
    try {
      onChange(await uploadImage(file));
    } catch (reason) {
      setUploadErrorMessage(
        reason instanceof Error
          ? reason.message
          : "ছবি আপলোড করা যায়নি। আবার চেষ্টা করুন।",
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="mt-1.5 space-y-3">
      <div className="flex items-center gap-4">
        <div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-full border border-stone-300 bg-stone-100 text-stone-500">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt="নির্বাচিত ছবির প্রিভিউ"
              className="absolute inset-0 size-full object-cover"
            />
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="size-10"
            >
              <circle
                cx="12"
                cy="8"
                r="4"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M4.5 21a7.5 7.5 0 0 1 15 0"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.5"
              />
            </svg>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={inputRef}
            id={id}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => void handleFileChange(event)}
            className="sr-only"
            aria-describedby={error ? `${id}-error` : undefined}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="min-h-12 rounded-lg bg-emerald-900 px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
          >
            {uploading
              ? "ছবি আপলোড হচ্ছে…"
              : value
                ? "ছবি বদলান"
                : "ছবি বাছাই করুন"}
          </button>
          {value ? (
            <button
              type="button"
              onClick={() => {
                onChange("");
                setUploadErrorMessage("");
              }}
              disabled={uploading}
              className="min-h-12 rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold disabled:opacity-60"
            >
              সরান
            </button>
          ) : null}
        </div>
      </div>
      <p className="text-sm font-normal text-stone-600">
        সর্বোচ্চ ১৬০০ পিক্সেল; আপলোডের আগে ছবি ছোট করা হবে (সর্বোচ্চ ৫ এমবি)।
      </p>
      {uploadErrorMessage ? (
        <p role="alert" className="text-sm font-normal text-red-700">
          {uploadErrorMessage}
        </p>
      ) : null}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-sm font-normal text-red-700"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

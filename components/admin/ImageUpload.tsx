"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 1600;
const MAX_FILES = 20;
const MAX_CONCURRENT_UPLOADS = 3;
const ACCEPTED_IMAGE_TYPES = new Set<string>(ACCEPTED_TYPES);

type UploadStatus = "queued" | "uploading" | "uploaded" | "failed";
type UploadEntry = {
  id: string;
  file: File;
  preview: string;
  progress: number;
  status: UploadStatus;
  error?: string;
};
type UploadState = "idle" | "uploading" | "failed" | "complete";
type UploadSignature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  uploadPreset: string;
  assetFolder: string;
  allowedFormats: string[];
};
type ImageUploadProps =
  | {
      multiple?: false;
      value: string;
      onChange: (value: string) => void;
      onStatusChange?: (status: UploadState) => void;
    }
  | {
      multiple: true;
      value: string[];
      onChange: (value: string[]) => void;
      onStatusChange?: (status: UploadState) => void;
    };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function errorText(value: unknown, fallback: string): string {
  return isRecord(value) && typeof value.error === "string"
    ? value.error
    : fallback;
}

function cloudinaryErrorText(responseText: string): string {
  const fallback = "ছবি আপলোড হয়নি। আবার চেষ্টা করুন।";
  let response: unknown;
  try {
    response = JSON.parse(responseText);
  } catch {
    return fallback;
  }
  if (
    !isRecord(response) ||
    !isRecord(response.error) ||
    typeof response.error.message !== "string"
  ) {
    return fallback;
  }

  const message = response.error.message.toLowerCase();
  if (message.includes("upload preset not found")) {
    return "আপলোড প্রিসেট পাওয়া যায়নি, অ্যাডমিনকে জানান";
  }
  if (message.includes("must be whitelisted for unsigned uploads")) {
    return "আপলোড প্রিসেট Signed করতে হবে";
  }
  if (
    message.includes("invalid signature") ||
    message.includes("invalid api_key") ||
    message.includes("must supply api_key")
  ) {
    return "আপলোডের অনুমতি মেলেনি, অ্যাডমিনকে জানান";
  }
  if (message.includes("file") && message.includes("too large")) {
    return "ছবির আকার অনেক বড়। ছোট ছবি বাছাই করুন।";
  }
  if (message.includes("invalid image")) {
    return "ছবিটি সঠিক ফরম্যাটের নয়। JPG, PNG বা WebP ছবি বাছাই করুন।";
  }
  return fallback;
}

function isAcceptedImageType(
  type: string,
): type is (typeof ACCEPTED_TYPES)[number] {
  return ACCEPTED_IMAGE_TYPES.has(type);
}

async function resizeImage(file: File): Promise<File> {
  const image = new Image();
  const objectUrl = URL.createObjectURL(file);
  image.src = objectUrl;
  try {
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("ছবিটি খোলা যায়নি।"));
    });

    const ratio = Math.min(
      1,
      MAX_IMAGE_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight),
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("ছবিটি প্রস্তুত করা যায়নি।");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const preferredType = "image/webp";
    let blob: Blob | null = null;
    for (const quality of [0.86, 0.75, 0.64, 0.52]) {
      blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, preferredType, quality),
      );
      if (blob && blob.size <= MAX_UPLOAD_BYTES) break;
    }
    if (
      !blob ||
      !isAcceptedImageType(blob.type) ||
      blob.size > MAX_UPLOAD_BYTES
    ) {
      blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.72),
      );
    }
    if (!blob || blob.size > MAX_UPLOAD_BYTES) {
      throw new Error("ছবির আকার ৫ এমবির বেশি।");
    }
    const extension =
      blob.type === "image/png"
        ? "png"
        : blob.type === "image/jpeg"
          ? "jpg"
          : "webp";
    return new File([blob], `awfa-image.${extension}`, { type: blob.type });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function readSignature(file: File): Promise<UploadSignature> {
  let response: Response;
  try {
    response = await fetch("/api/admin/upload-signature", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contentType: file.type, size: file.size }),
    });
  } catch {
    throw new Error("ইন্টারনেট সংযোগে সমস্যা হয়েছে।");
  }
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new Error("আপলোডের অনুমতি পাওয়া যায়নি।");
  }
  if (!response.ok || !isRecord(body) || !isRecord(body.data)) {
    throw new Error(errorText(body, "আপলোডের অনুমতি পাওয়া যায়নি।"));
  }
  const data = body.data;
  if (
    typeof data.cloudName !== "string" ||
    typeof data.apiKey !== "string" ||
    typeof data.timestamp !== "number" ||
    typeof data.signature !== "string" ||
    typeof data.uploadPreset !== "string" ||
    typeof data.assetFolder !== "string" ||
    !Array.isArray(data.allowedFormats) ||
    !data.allowedFormats.every(
      (format): format is string => typeof format === "string",
    )
  ) {
    throw new Error("আপলোডের তথ্য সঠিক নয়।");
  }
  return {
    cloudName: data.cloudName,
    apiKey: data.apiKey,
    timestamp: data.timestamp,
    signature: data.signature,
    uploadPreset: data.uploadPreset,
    assetFolder: data.assetFolder,
    allowedFormats: data.allowedFormats,
  };
}

function uploadToCloudinary(
  file: File,
  signature: UploadSignature,
  onProgress: (progress: number) => void,
  onRequest: (request: XMLHttpRequest) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    const body = new FormData();
    body.append("file", file);
    body.append("api_key", signature.apiKey);
    body.append("timestamp", String(signature.timestamp));
    body.append("signature", signature.signature);
    body.append("upload_preset", signature.uploadPreset);
    body.append("asset_folder", signature.assetFolder);
    body.append("allowed_formats", signature.allowedFormats.join(","));
    request.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(signature.cloudName)}/image/upload`,
    );
    onRequest(request);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(
          Math.min(99, Math.round((event.loaded / event.total) * 100)),
        );
      }
    };
    request.onerror = () => reject(new Error("ইন্টারনেট সংযোগে সমস্যা হয়েছে।"));
    request.onabort = () => reject(new Error("আপলোড বাতিল হয়েছে।"));
    request.onload = () => {
      if (request.status < 200 || request.status >= 300) {
        if (process.env.NODE_ENV === "development") {
          console.error("Cloudinary upload failed", {
            status: request.status,
            responseText: request.responseText,
          });
        }
        reject(new Error(cloudinaryErrorText(request.responseText)));
        return;
      }

      let response: unknown;
      try {
        response = JSON.parse(request.responseText);
      } catch {
        reject(new Error("আপলোডের উত্তর সঠিক নয়।"));
        return;
      }
      if (!isRecord(response) || typeof response.secure_url !== "string") {
        reject(new Error("ছবি আপলোড হয়নি। আবার চেষ্টা করুন।"));
        return;
      }
      resolve(response.secure_url);
    };
    request.send(body);
  });
}

export default function ImageUpload(props: ImageUploadProps) {
  const [entries, setEntries] = useState<UploadEntry[]>([]);
  const entriesRef = useRef<UploadEntry[]>([]);
  const urlsRef = useRef(props.multiple ? [...props.value] : []);
  const queueRef = useRef<UploadEntry[]>([]);
  const activeCountRef = useRef(0);
  const pumpQueueRef = useRef<() => void>(() => {});
  const requestsRef = useRef(new Map<string, XMLHttpRequest>());
  const mountedRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousStatusRef = useRef<UploadState>("idle");
  const [dragging, setDragging] = useState(false);
  const [message, setMessage] = useState("");

  const updateEntries = useCallback(
    (update: (current: UploadEntry[]) => UploadEntry[]) => {
      const next = update(entriesRef.current);
      entriesRef.current = next;
      setEntries(next);
    },
    [],
  );

  const updateEntry = useCallback(
    (id: string, update: (entry: UploadEntry) => UploadEntry) => {
      updateEntries((current) =>
        current.map((entry) => (entry.id === id ? update(entry) : entry)),
      );
    },
    [updateEntries],
  );

  const uploadEntry = useCallback(
    async (entry: UploadEntry) => {
      try {
        updateEntry(entry.id, (current) => ({
          ...current,
          status: "uploading",
          progress: 0,
          error: undefined,
        }));
        const resized = await resizeImage(entry.file);
        if (!entriesRef.current.some((current) => current.id === entry.id))
          return;
        const signature = await readSignature(resized);
        if (!entriesRef.current.some((current) => current.id === entry.id))
          return;
        const url = await uploadToCloudinary(
          resized,
          signature,
          (progress) =>
            updateEntry(entry.id, (current) => ({ ...current, progress })),
          (request) => requestsRef.current.set(entry.id, request),
        );
        if (!entriesRef.current.some((current) => current.id === entry.id))
          return;
        if (props.multiple) {
          const next = [...urlsRef.current, url];
          urlsRef.current = next;
          props.onChange(next);
        } else {
          props.onChange(url);
        }
        updateEntry(entry.id, (current) => ({
          ...current,
          status: "uploaded",
          progress: 100,
        }));
      } catch (reason) {
        updateEntry(entry.id, (current) => ({
          ...current,
          status: "failed",
          error: reason instanceof Error ? reason.message : "ছবি আপলোড হয়নি।",
        }));
      } finally {
        requestsRef.current.delete(entry.id);
        activeCountRef.current -= 1;
        pumpQueueRef.current();
      }
    },
    [props, updateEntry],
  );

  const pumpQueue = useCallback(() => {
    if (!mountedRef.current) return;
    const limit = props.multiple ? MAX_CONCURRENT_UPLOADS : 1;
    while (activeCountRef.current < limit && queueRef.current.length > 0) {
      const entry = queueRef.current.shift();
      if (!entry) continue;
      activeCountRef.current += 1;
      void uploadEntry(entry);
    }
  }, [props.multiple, uploadEntry]);
  useEffect(() => {
    pumpQueueRef.current = pumpQueue;
  }, [pumpQueue]);

  const addFiles = useCallback(
    (files: File[]) => {
      setMessage("");
      const accepted: UploadEntry[] = [];
      for (const file of files) {
        if (!isAcceptedImageType(file.type)) {
          setMessage("শুধু JPG, PNG বা WebP ছবি বাছাই করুন।");
          continue;
        }
        accepted.push({
          id: crypto.randomUUID(),
          file,
          preview: URL.createObjectURL(file),
          progress: 0,
          status: "queued",
        });
      }
      if (!accepted.length) return;

      if (props.multiple) {
        const remaining = MAX_FILES - entriesRef.current.length;
        if (remaining <= 0) {
          accepted.forEach((entry) => URL.revokeObjectURL(entry.preview));
          setMessage("একবারে সর্বোচ্চ ২০টি ছবি বাছাই করা যাবে।");
          return;
        }
        const added = accepted.slice(0, remaining);
        accepted
          .slice(remaining)
          .forEach((entry) => URL.revokeObjectURL(entry.preview));
        if (added.length < accepted.length) {
          setMessage("একবারে সর্বোচ্চ ২০টি ছবি বাছাই করা যাবে।");
        }
        updateEntries((current) => [...current, ...added]);
        queueRef.current.push(...added);
      } else {
        const entry = accepted[0];
        accepted.slice(1).forEach((file) => URL.revokeObjectURL(file.preview));
        if (!entry) return;
        for (const current of entriesRef.current) {
          URL.revokeObjectURL(current.preview);
          requestsRef.current.get(current.id)?.abort();
        }
        updateEntries(() => [entry]);
        queueRef.current = [entry];
      }
      pumpQueue();
    },
    [props.multiple, pumpQueue, updateEntries],
  );

  useEffect(() => {
    if (!props.multiple) return;
    urlsRef.current = props.value;
  }, [props.multiple, props.value]);

  const uploadState: UploadState = entries.some(
    (entry) => entry.status === "queued" || entry.status === "uploading",
  )
    ? "uploading"
    : entries.some((entry) => entry.status === "failed")
      ? "failed"
      : entries.length > 0
        ? "complete"
        : "idle";

  useEffect(() => {
    if (previousStatusRef.current === uploadState) return;
    previousStatusRef.current = uploadState;
    props.onStatusChange?.(uploadState);
  }, [props, uploadState]);

  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const files = Array.from(event.clipboardData?.items ?? [])
        .filter((item) => item.kind === "file")
        .map((item) => item.getAsFile())
        .filter((file): file is File => file !== null);
      if (!files.length) return;
      event.preventDefault();
      addFiles(files);
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [addFiles]);

  useEffect(() => {
    const requests = requestsRef.current;
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      queueRef.current = [];
      entriesRef.current.forEach((entry) => URL.revokeObjectURL(entry.preview));
      entriesRef.current = [];
      requests.forEach((request) => request.abort());
    };
  }, []);

  function handleFiles(files: FileList | null) {
    if (files) addFiles(Array.from(files));
    if (inputRef.current) inputRef.current.value = "";
  }

  function retry(entry: UploadEntry) {
    updateEntry(entry.id, (current) => ({
      ...current,
      status: "queued",
      progress: 0,
      error: undefined,
    }));
    queueRef.current.push(entry);
    pumpQueue();
  }

  function removeSingle() {
    for (const entry of entriesRef.current) {
      URL.revokeObjectURL(entry.preview);
      requestsRef.current.get(entry.id)?.abort();
    }
    entriesRef.current = [];
    setEntries([]);
    queueRef.current = [];
    if (!props.multiple) props.onChange("");
  }

  const currentEntry = entries[0];

  return (
    <div className="text-base font-semibold">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          addFiles(Array.from(event.dataTransfer.files));
        }}
        className={`rounded-2xl border-2 border-dashed p-4 text-center ${
          dragging ? "border-emerald-700 bg-emerald-50" : "border-stone-300"
        }`}
      >
        {props.multiple ? (
          <p className="mb-3 text-sm font-normal text-stone-600">
            সর্বোচ্চ ২০টি ছবি বাছাই করুন
          </p>
        ) : null}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={props.multiple === true}
          onChange={(event) => handleFiles(event.target.files)}
          className="sr-only"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="min-h-14 w-full rounded-xl bg-emerald-900 px-5 py-4 text-lg font-bold text-white"
        >
          ছবি বাছাই করুন
        </button>
        <p className="mt-3 text-sm font-normal text-stone-600">
          অথবা ছবি এখানে টেনে এনে ছাড়ুন
        </p>
        <p className="mt-1 text-sm font-normal text-stone-600">
          কপি করা ছবি পেস্ট করেও যোগ করতে পারবেন
        </p>
      </div>

      {!props.multiple && props.value ? (
        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-stone-200 p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={props.value}
            alt="নির্বাচিত ছবি"
            className="size-20 rounded-lg object-cover"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="min-h-12 rounded-lg border border-stone-300 px-4 py-2"
          >
            বদলান
          </button>
          <button
            type="button"
            onClick={removeSingle}
            className="min-h-12 rounded-lg border border-red-200 px-4 py-2 text-red-800"
          >
            মুছুন
          </button>
        </div>
      ) : null}

      {entries
        .filter((entry) => props.multiple || entry.status !== "uploaded")
        .map((entry) => (
          <div
            key={entry.id}
            className="mt-3 flex items-center gap-3 rounded-xl border border-stone-200 p-3"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={entry.preview}
              alt="ছবির প্রিভিউ"
              className="size-16 shrink-0 rounded-lg object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {entry.file.name}
              </p>
              {entry.status === "failed" ? (
                <p
                  role="alert"
                  className="mt-1 text-sm font-normal text-red-700"
                >
                  {entry.error}
                </p>
              ) : (
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-stone-200">
                  <div
                    className="h-full rounded-full bg-emerald-700 transition-[width]"
                    style={{
                      width: `${entry.status === "uploaded" ? 100 : entry.progress}%`,
                    }}
                  />
                </div>
              )}
              <p className="mt-1 text-xs font-normal text-stone-600">
                {entry.status === "uploaded"
                  ? "আপলোড সম্পন্ন"
                  : entry.status === "failed"
                    ? ""
                    : entry.status === "queued"
                      ? "অপেক্ষায়…"
                      : `আপলোড হচ্ছে ${entry.progress.toLocaleString("bn-BD")}%`}
              </p>
            </div>
            {entry.status === "failed" ? (
              <button
                type="button"
                onClick={() => retry(entry)}
                className="min-h-12 shrink-0 rounded-lg border border-stone-300 px-3 py-2 text-sm"
              >
                আবার চেষ্টা
              </button>
            ) : null}
          </div>
        ))}
      {!props.multiple &&
      !props.value &&
      currentEntry?.status === "uploaded" ? (
        <p className="mt-2 text-sm text-emerald-800">ছবি আপলোড সম্পন্ন।</p>
      ) : null}
      {message ? (
        <p role="alert" className="mt-2 text-sm font-normal text-red-700">
          {message}
        </p>
      ) : null}
    </div>
  );
}

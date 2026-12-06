import { z } from "zod";

const envSchema = z.object({
  MONGODB_URI: z.string().trim().min(1),
  JWT_SECRET: z.string().min(32),
  ADMIN_EMAIL: z.string().trim().email(),
  ADMIN_PASSWORD: z.string().min(12),
  SITE_URL: z.string().trim().url(),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  CLOUDINARY_CLOUD_NAME: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().trim().min(1).optional(),
  ),
  CLOUDINARY_API_KEY: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().trim().min(1).optional(),
  ),
  CLOUDINARY_API_SECRET: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().trim().min(1).optional(),
  ),
  CLOUDINARY_UPLOAD_PRESET: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().trim().min(1).optional(),
  ),
  RESEND_API_KEY: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().trim().min(1).optional(),
  ),
  RESEND_FROM_EMAIL: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().trim().email().optional(),
  ),
  ADMIN_NOTIFY_EMAIL: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().trim().email().optional(),
  ),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const missingOrInvalid = parsed.error.issues
    .map((issue) => issue.path.join("."))
    .filter(Boolean)
    .join(", ");

  throw new Error(`Invalid environment configuration: ${missingOrInvalid}`);
}

export const env = parsed.data;

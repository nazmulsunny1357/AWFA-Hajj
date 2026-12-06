import net from "node:net";
import mongoose, { Model, Schema } from "mongoose";
import { connectToDatabase } from "./db";

type RateLimitWindow = {
  key: string;
  ip: string;
  route: string;
  windowStart: number;
  count: number;
  expiresAt: Date;
};

type RateLimitOptions = {
  limit: number;
  windowMs: number;
};

type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetAt: number;
};

const windowSchema = new Schema<RateLimitWindow>(
  {
    key: { type: String, required: true, unique: true },
    ip: { type: String, required: true },
    route: { type: String, required: true },
    windowStart: { type: Number, required: true },
    count: { type: Number, required: true, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false },
);

windowSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const RateLimitWindowModel =
  (mongoose.models.RateLimitWindow as Model<RateLimitWindow>) ??
  mongoose.model<RateLimitWindow>("RateLimitWindow", windowSchema);

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const candidate = forwardedFor.split(",")[0]?.trim();
    if (candidate) {
      const ip = candidate.startsWith("[") && candidate.includes("]")
        ? candidate.slice(1, candidate.indexOf("]"))
        : candidate;

      if (net.isIP(ip) !== 0) {
        return ip;
      }
    }
  }

  return "unknown";
}

export async function rateLimit(
  request: Request,
  route: string,
  options: RateLimitOptions,
): Promise<RateLimitResult> {
  await connectToDatabase();

  const ip = getClientIp(request);
  const now = Date.now();
  const windowStart = Math.floor(now / options.windowMs) * options.windowMs;
  const resetAt = windowStart + options.windowMs;
  const key = `${ip}:${route}:${windowStart}`;

  await RateLimitWindowModel.init();

  const updateEntry = () =>
    RateLimitWindowModel.findOneAndUpdate(
      { key },
      {
        $setOnInsert: {
          key,
          ip,
          route,
          windowStart,
          expiresAt: new Date(resetAt + 60_000),
        },
        $inc: { count: 1 },
      },
      { upsert: true, returnDocument: "after", new: true },
    ).lean();
  const entry = await updateEntry().catch((error: unknown) => {
    if (
      typeof error !== "object" ||
      error === null ||
      !("code" in error) ||
      error.code !== 11000
    ) {
      throw error;
    }

    return updateEntry();
  });

  const count = entry?.count ?? 1;

  return {
    allowed: count <= options.limit,
    remaining: Math.max(0, options.limit - count),
    resetAt,
  };
}

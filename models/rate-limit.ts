import { InferSchemaType, model, models, Schema } from "mongoose";

const rateLimitSchema = new Schema(
  {
    key: { type: String, required: true, trim: true },
    count: { type: Number, required: true, min: 0, default: 0 },
    windowStart: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

rateLimitSchema.index({ key: 1 }, { unique: true });
rateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type RateLimit = InferSchemaType<typeof rateLimitSchema>;

const RateLimitModel = models.RateLimit ?? model("RateLimit", rateLimitSchema);

export default RateLimitModel;

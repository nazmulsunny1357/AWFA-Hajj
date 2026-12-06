import { InferSchemaType, model, models, Schema, type Model } from "mongoose";

const guideSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    photo: { type: String, default: "" },
    role: { type: String, required: true, trim: true },
    bio: { type: String, default: "" },
    languages: { type: [String], default: [] },
    experienceYears: { type: Number, min: 0, default: 0 },
    tripsCount: { type: Number, min: 0, default: 0 },
    phone: { type: String, default: "" },
    capacity: { type: Number, min: 0, default: 0 },
    isActive: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

guideSchema.index({ isActive: 1, order: 1 });

export type Guide = InferSchemaType<typeof guideSchema>;

const GuideModel =
  (models.Guide as Model<Guide> | undefined) ??
  model<Guide>("Guide", guideSchema);

export default GuideModel;

import { InferSchemaType, model, models, Schema, type Model } from "mongoose";

const packageSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ["hajj", "umrah"], required: true },
    dates: {
      departure: { type: Date, required: true },
      return: { type: Date, required: true },
    },
    durationDays: { type: Number, required: true, min: 1 },
    hotelDistance: { type: String, required: true, trim: true },
    flightType: { type: String, enum: ["direct", "transit"], required: true },
    inclusions: { type: [String], default: [] },
    priceNote: { type: String, required: true, trim: true },
    seatsTotal: { type: Number, required: true, min: 0 },
    seatsLeft: { type: Number, required: true, min: 0 },
    guideIds: {
      type: [{ type: Schema.Types.ObjectId, ref: "Guide" }],
      default: [],
    },
    isActive: { type: Boolean, default: false },
  },
  { timestamps: true },
);

packageSchema.index({ type: 1, isActive: 1, "dates.departure": 1 });
packageSchema.index({ isActive: 1, createdAt: -1 });

export type Package = InferSchemaType<typeof packageSchema>;

const PackageModel =
  (models.Package as Model<Package> | undefined) ??
  model<Package>("Package", packageSchema);

export default PackageModel;

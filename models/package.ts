import { InferSchemaType, model, models, Schema, type Model } from "mongoose";

const packageSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ["hajj", "umrah"], required: true },
    departureDate: { type: Date },
    flightSchedule: { type: String, trim: true },
    returnNote: { type: String, trim: true },
    dates: {
      departure: { type: Date },
      return: { type: Date },
    },
    tier: {
      type: String,
      enum: ["economy", "standard", "premium", "vip"],
    },
    durationDays: { type: Number, min: 1 },
    durationText: { type: String, trim: true },
    hotelDistance: { type: String, trim: true },
    makkahDistance: { type: String, trim: true },
    madinahDistance: { type: String, trim: true },
    minaArafatStay: { type: String, trim: true },
    shiftingType: { type: String, enum: ["shifting", "non_shifting"] },
    flightType: { type: String, enum: ["direct", "transit"], required: true },
    airline: { type: String, trim: true },
    makkahHotel: {
      name: { type: String, trim: true },
      distance: { type: String, trim: true },
    },
    madinahHotel: {
      name: { type: String, trim: true },
      distance: { type: String, trim: true },
    },
    meals: { type: String, trim: true },
    laundry: { type: Boolean },
    specialServices: { type: [String], default: undefined },
    mealIncluded: { type: Boolean },
    muallim: { type: String, trim: true },
    luggage: { type: String, trim: true },
    inclusions: { type: [String], default: [] },
    exclusions: { type: String, trim: true },
    note: { type: String, trim: true },
    price: { type: Number, min: 0 },
    priceNote: { type: String, trim: true },
    seatsTotal: { type: Number, min: 0 },
    seatsLeft: { type: Number, min: 0 },
    order: { type: Number, default: 0 },
    guideIds: {
      type: [{ type: Schema.Types.ObjectId, ref: "Guide" }],
      default: [],
    },
    isActive: { type: Boolean, default: true },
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

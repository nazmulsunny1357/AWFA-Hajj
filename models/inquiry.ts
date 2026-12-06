import { InferSchemaType, model, models, Schema } from "mongoose";

const inquirySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    packageId: { type: Schema.Types.ObjectId, ref: "Package" },
    guideId: { type: Schema.Types.ObjectId, ref: "Guide" },
    guidePreference: {
      type: String,
      enum: ["specific", "any"],
      default: "any",
      required: true,
    },
    travelers: { type: Number, required: true, min: 1 },
    message: { type: String, default: "" },
    source: { type: String, enum: ["web", "chat"], required: true },
    status: {
      type: String,
      enum: ["new", "contacted", "confirmed", "cancelled"],
      default: "new",
      required: true,
    },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
);

inquirySchema.index({ status: 1, createdAt: -1 });
inquirySchema.index({ phone: 1, createdAt: -1 });

export type Inquiry = InferSchemaType<typeof inquirySchema>;

const InquiryModel = models.Inquiry ?? model("Inquiry", inquirySchema);

export default InquiryModel;

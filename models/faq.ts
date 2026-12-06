import { InferSchemaType, model, models, Schema } from "mongoose";

const faqSchema = new Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    category: { type: String, default: "general", trim: true },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: false },
  },
  { timestamps: true },
);

faqSchema.index({ isActive: 1, category: 1, order: 1 });

export type Faq = InferSchemaType<typeof faqSchema>;

const FaqModel = models.Faq ?? model("Faq", faqSchema);

export default FaqModel;

import { InferSchemaType, model, models, Schema } from "mongoose";

const chatFaqSchema = new Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    keywords: { type: [String], default: [] },
    isActive: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

chatFaqSchema.index({ isActive: 1, order: 1 });
chatFaqSchema.index({ keywords: 1 });

export type ChatFaq = InferSchemaType<typeof chatFaqSchema>;

const ChatFaqModel = models.ChatFaq ?? model("ChatFaq", chatFaqSchema);

export default ChatFaqModel;

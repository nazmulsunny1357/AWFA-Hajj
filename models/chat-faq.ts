import {
  InferSchemaType,
  model,
  models,
  Schema,
  type Model,
} from "mongoose";
import { CHAT_FAQ_ACTION_TYPES, CHAT_FAQ_CATEGORIES } from "@/lib/chat-faq";

const chatFaqSchema = new Schema(
  {
    category: {
      type: String,
      enum: CHAT_FAQ_CATEGORIES,
      required: true,
      trim: true,
    },
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    keywords: { type: [String], default: [] },
    isActive: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    actionType: {
      type: String,
      enum: CHAT_FAQ_ACTION_TYPES,
      default: "none",
    },
  },
  { timestamps: true },
);

chatFaqSchema.index({ isActive: 1, order: 1 });
chatFaqSchema.index({ keywords: 1 });

export type ChatFaq = InferSchemaType<typeof chatFaqSchema>;

const ChatFaqModel =
  (models.ChatFaq as Model<ChatFaq> | undefined) ??
  model<ChatFaq>("ChatFaq", chatFaqSchema);

export default ChatFaqModel;

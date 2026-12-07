import { InferSchemaType, model, models, Schema } from "mongoose";

const unansweredQuestionSchema = new Schema(
  {
    question: { type: String, required: true, trim: true },
    normalizedQuestion: { type: String, required: true, trim: true },
    source: { type: String, enum: ["web", "chat"], default: "chat" },
    status: {
      type: String,
      enum: ["new", "reviewed", "answered"],
      default: "new",
    },
    answer: { type: String, default: "" },
    count: { type: Number, min: 1, default: 1 },
    lastAskedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

unansweredQuestionSchema.index({ normalizedQuestion: 1 }, { unique: true });
unansweredQuestionSchema.index({ status: 1, updatedAt: -1 });

export type UnansweredQuestion = InferSchemaType<
  typeof unansweredQuestionSchema
>;

const UnansweredQuestionModel =
  models.UnansweredQuestion ??
  model("UnansweredQuestion", unansweredQuestionSchema);

export default UnansweredQuestionModel;

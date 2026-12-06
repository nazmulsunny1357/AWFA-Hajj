import { InferSchemaType, model, models, Schema } from "mongoose";

const memberSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    packageId: { type: Schema.Types.ObjectId, ref: "Package" },
    inquiryId: { type: Schema.Types.ObjectId, ref: "Inquiry" },
    status: {
      type: String,
      enum: ["active", "completed", "cancelled"],
      default: "active",
      required: true,
    },
  },
  { timestamps: true },
);

memberSchema.index({ phone: 1 });
memberSchema.index({ packageId: 1, status: 1 });

export type Member = InferSchemaType<typeof memberSchema>;

const MemberModel = models.Member ?? model("Member", memberSchema);

export default MemberModel;

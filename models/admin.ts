import { InferSchemaType, model, models, Schema } from "mongoose";

const adminSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["admin", "editor"], default: "admin" },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true },
);

adminSchema.index({ email: 1 }, { unique: true });

export type Admin = InferSchemaType<typeof adminSchema>;

const AdminModel = models.Admin ?? model("Admin", adminSchema);

export default AdminModel;

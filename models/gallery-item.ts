import { InferSchemaType, model, models, Schema } from "mongoose";

const galleryItemSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    alt: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["hajj", "umrah", "general"],
      default: "general",
    },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: false },
  },
  { timestamps: true },
);

galleryItemSchema.index({ isActive: 1, order: 1 });

export type GalleryItem = InferSchemaType<typeof galleryItemSchema>;

const GalleryItemModel =
  models.GalleryItem ?? model("GalleryItem", galleryItemSchema);

export default GalleryItemModel;

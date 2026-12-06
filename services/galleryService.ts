import GalleryItem from "@/models/gallery-item";
import { connectDb } from "@/lib/db";

export async function getActiveGalleryItems() {
  await connectDb();

  return GalleryItem.find({ isActive: true }).sort({ order: 1, _id: 1 }).lean();
}

import Faq from "@/models/faq";
import { connectDb } from "@/lib/db";

export async function getActiveFaqs() {
  await connectDb();

  return Faq.find({ isActive: true })
    .sort({ order: 1, category: 1, _id: 1 })
    .lean();
}

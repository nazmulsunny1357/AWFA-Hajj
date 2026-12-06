import SiteSetting from "@/models/site-setting";
import { connectDb } from "@/lib/db";

export async function getSiteSettings() {
  await connectDb();

  return SiteSetting.find()
    .select({ key: 1, value: 1 })
    .sort({ key: 1 })
    .lean();
}

import { Types } from "mongoose";
import Guide from "@/models/guide";
import Package from "@/models/package";
import { connectDb } from "@/lib/db";

const publicGuideFields =
  "name photo role bio languages experienceYears tripsCount capacity order";

export async function getActiveGuides(packageId?: string) {
  await connectDb();

  if (!packageId) {
    return Guide.find({ isActive: true })
      .select(publicGuideFields)
      .sort({ order: 1, _id: 1 })
      .lean();
  }

  const pkg = await Package.findOne({
    _id: packageId,
    isActive: true,
  })
    .select({ guideIds: 1 })
    .lean<{ guideIds: Types.ObjectId[] }>();

  if (!pkg) {
    return [];
  }

  return Guide.find({ _id: { $in: pkg.guideIds }, isActive: true })
    .select(publicGuideFields)
    .sort({ order: 1, _id: 1 })
    .lean();
}

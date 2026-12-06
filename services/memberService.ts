import Member from "@/models/member";
import { connectDb } from "@/lib/db";

export async function getActiveMembers() {
  await connectDb();

  return Member.find({ status: "active" })
    .select({ name: 1 })
    .sort({ createdAt: -1, _id: 1 })
    .lean();
}

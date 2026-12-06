import { NextRequest } from "next/server";
import { ok, serverError } from "@/lib/apiResponse";
import { authenticateAdmin } from "@/lib/adminApi";
import { connectToDatabase } from "@/lib/db";
import Inquiry from "@/models/inquiry";

export const runtime = "nodejs";

function getDhakaDateWindows(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) =>
    parts.find((value) => value.type === type)?.value;
  const year = Number(part("year"));
  const month = Number(part("month"));
  const day = Number(part("day"));
  const dhakaMidnightUtc = Date.UTC(year, month - 1, day) - 6 * 60 * 60 * 1000;
  const dayOfWeek = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const daysSinceMonday = (dayOfWeek + 6) % 7;

  return {
    todayStart: new Date(dhakaMidnightUtc),
    weekStart: new Date(
      dhakaMidnightUtc - daysSinceMonday * 24 * 60 * 60 * 1000,
    ),
  };
}

export async function GET(request: NextRequest) {
  try {
    const authError = await authenticateAdmin(request);
    if (authError) return authError;

    await connectToDatabase();
    const { todayStart, weekStart } = getDhakaDateWindows(new Date());
    const [newToday, newThisWeek, byStatus, byGuide] = await Promise.all([
      Inquiry.countDocuments({ createdAt: { $gte: todayStart } }),
      Inquiry.countDocuments({ createdAt: { $gte: weekStart } }),
      Inquiry.aggregate<{ _id: string; count: number }>([
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Inquiry.aggregate<{ _id: string; count: number }>([
        {
          $lookup: {
            from: "guides",
            localField: "guideId",
            foreignField: "_id",
            as: "guide",
          },
        },
        {
          $group: {
            _id: {
              $ifNull: [
                { $arrayElemAt: ["$guide.name", 0] },
                "গাইড নির্ধারিত নয়",
              ],
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1, _id: 1 } },
      ]),
    ]);

    return ok({
      newToday,
      newThisWeek,
      byStatus: byStatus.map(({ _id, count }) => ({ status: _id, count })),
      byGuide: byGuide.map(({ _id, count }) => ({ guide: _id, count })),
    });
  } catch (error) {
    console.error("Failed to load admin dashboard stats", error);
    return serverError("সার্ভারে সমস্যা হয়েছে");
  }
}

import { Types } from "mongoose";
import Inquiry from "@/models/inquiry";
import Package, { type Package as PackageRecord } from "@/models/package";
import { connectDb } from "@/lib/db";

type PublicPackage = PackageRecord & { _id: Types.ObjectId };

const confirmedInquiryLookup = {
  $lookup: {
    from: Inquiry.collection.name,
    let: { packageId: "$_id" },
    pipeline: [
      {
        $match: {
          status: "confirmed",
          $expr: { $eq: ["$packageId", "$$packageId"] },
        },
      },
      { $group: { _id: null, travelers: { $sum: "$travelers" } } },
    ],
    as: "confirmedInquiries",
  },
};

const calculateSeatsLeft = {
  $set: {
    seatsLeft: {
      $max: [
        0,
        {
          $subtract: [
            "$seatsTotal",
            { $ifNull: [{ $first: "$confirmedInquiries.travelers" }, 0] },
          ],
        },
      ],
    },
  },
};

const removeInquiryTotals = { $unset: "confirmedInquiries" };

export async function getActivePackages(): Promise<PublicPackage[]> {
  await connectDb();

  return Package.aggregate<PublicPackage>([
    { $match: { isActive: true } },
    { $sort: { "dates.departure": 1, _id: 1 } },
    confirmedInquiryLookup,
    calculateSeatsLeft,
    removeInquiryTotals,
  ]);
}

export async function getActivePackageById(
  id: string,
): Promise<PublicPackage | null> {
  await connectDb();

  const [pkg] = await Package.aggregate<PublicPackage>([
    { $match: { _id: new Types.ObjectId(id), isActive: true } },
    confirmedInquiryLookup,
    calculateSeatsLeft,
    removeInquiryTotals,
  ]);

  return pkg ?? null;
}

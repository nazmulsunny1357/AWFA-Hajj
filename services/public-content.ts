import { connectToDatabase } from "@/lib/db";
import ChatFaq from "@/models/chat-faq";
import Faq from "@/models/faq";
import GalleryItem from "@/models/gallery-item";
import Guide from "@/models/guide";
import Inquiry from "@/models/inquiry";
import Package from "@/models/package";
import SiteSetting from "@/models/site-setting";

export type PublicPackage = {
  id: string;
  title: string;
  type: "hajj" | "umrah";
  departure: string;
  return: string;
  durationDays: number;
  hotelDistance: string;
  flightType: "direct" | "transit";
  inclusions: string[];
  priceNote: string;
  seatsTotal: number;
  seatsLeft: number;
  guideIds: string[];
};

export type PublicGuide = {
  id: string;
  name: string;
  photo: string;
  role: string;
  bio: string;
  languages: string[];
  experienceYears: number;
  tripsCount: number;
  capacity: number;
  isFull: boolean;
};

export type PublicGalleryItem = {
  id: string;
  title: string;
  image: string;
  alt: string;
  category: "hajj" | "umrah" | "general";
};

export type PublicFaq = {
  id: string;
  question: string;
  answer: string;
  category: string;
};

export type PublicChatFaq = {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
};

export type PublicSiteSettings = Record<string, unknown>;

type LeanPackage = {
  _id: { toString(): string };
  title: string;
  type: "hajj" | "umrah";
  dates: { departure: Date; return: Date };
  durationDays: number;
  hotelDistance: string;
  flightType: "direct" | "transit";
  inclusions: string[];
  priceNote: string;
  seatsTotal: number;
  seatsLeft: number;
  guideIds: Array<{ toString(): string }>;
};

type LeanNamedItem = {
  _id: { toString(): string };
  name: string;
  photo: string;
  role: string;
  bio: string;
  languages: string[];
  experienceYears: number;
  tripsCount: number;
  capacity: number;
};

type LeanGalleryItem = {
  _id: { toString(): string };
  title: string;
  image: string;
  alt: string;
  category: "hajj" | "umrah" | "general";
};

type LeanFaq = {
  _id: { toString(): string };
  question: string;
  answer: string;
  category: string;
};

type LeanChatFaq = {
  _id: { toString(): string };
  question: string;
  answer: string;
  keywords: string[];
};

export async function getActivePackages(): Promise<PublicPackage[]> {
  await connectToDatabase();
  const items = (await Package.find({ isActive: true })
    .sort({ "dates.departure": 1 })
    .lean()) as LeanPackage[];

  return items.map((item) => ({
    id: item._id.toString(),
    title: item.title,
    type: item.type,
    departure: item.dates.departure.toISOString(),
    return: item.dates.return.toISOString(),
    durationDays: item.durationDays,
    hotelDistance: item.hotelDistance,
    flightType: item.flightType,
    inclusions: item.inclusions,
    priceNote: item.priceNote,
    seatsTotal: item.seatsTotal,
    seatsLeft: item.seatsLeft,
    guideIds: item.guideIds.map((id) => id.toString()),
  }));
}

export async function getActiveGuides(): Promise<PublicGuide[]> {
  await connectToDatabase();
  const items = (await Guide.find({ isActive: true })
    .sort({ order: 1, name: 1 })
    .lean()) as LeanNamedItem[];
  const bookings = await Inquiry.aggregate<{
    _id: { toString(): string };
    travelers: number;
  }>([
    {
      $match: {
        guideId: { $exists: true, $ne: null },
        status: { $ne: "cancelled" },
      },
    },
    { $group: { _id: "$guideId", travelers: { $sum: "$travelers" } } },
  ]);
  const bookedTravelers = new Map(
    bookings.map((booking) => [booking._id.toString(), booking.travelers]),
  );

  return items.map((item) => ({
    id: item._id.toString(),
    name: item.name,
    photo: item.photo,
    role: item.role,
    bio: item.bio,
    languages: item.languages,
    experienceYears: item.experienceYears,
    tripsCount: item.tripsCount,
    capacity: item.capacity,
    isFull: (bookedTravelers.get(item._id.toString()) ?? 0) >= item.capacity,
  }));
}

export async function getActiveGalleryItems(): Promise<PublicGalleryItem[]> {
  await connectToDatabase();
  const items = (await GalleryItem.find({ isActive: true })
    .sort({ order: 1, createdAt: -1 })
    .lean()) as unknown as LeanGalleryItem[];

  return items.map((item) => ({
    id: item._id.toString(),
    title: item.title,
    image: item.image,
    alt: item.alt,
    category: item.category,
  }));
}

export async function getActiveFaqs(): Promise<PublicFaq[]> {
  await connectToDatabase();
  const items = (await Faq.find({ isActive: true })
    .sort({ order: 1, createdAt: 1 })
    .lean()) as unknown as LeanFaq[];

  return items.map((item) => ({
    id: item._id.toString(),
    question: item.question,
    answer: item.answer,
    category: item.category,
  }));
}

export async function getActiveChatFaqs(): Promise<PublicChatFaq[]> {
  await connectToDatabase();
  const items = (await ChatFaq.find({ isActive: true })
    .sort({ order: 1 })
    .lean()) as unknown as LeanChatFaq[];

  return items.map((item) => ({
    id: item._id.toString(),
    question: item.question,
    answer: item.answer,
    keywords: item.keywords,
  }));
}

export async function getPublicSiteSettings(): Promise<PublicSiteSettings> {
  await connectToDatabase();
  const items = await SiteSetting.find().lean();
  return Object.fromEntries(items.map((item) => [item.key, item.value]));
}

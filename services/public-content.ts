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
  departure?: string;
  return?: string;
  returnNote?: string;
  tier?: "economy" | "standard" | "premium" | "vip";
  durationDays?: number;
  durationText?: string;
  hotelDistance?: string;
  makkahDistance?: string;
  madinahDistance?: string;
  minaArafatStay?: string;
  shiftingType?: "shifting" | "non_shifting";
  makkahHotel?: { name?: string; distance?: string };
  madinahHotel?: { name?: string; distance?: string };
  flightType: "direct" | "transit";
  meals?: string;
  laundry?: boolean;
  specialServices?: string[];
  mealIncluded?: boolean;
  airline?: string;
  flightSchedule?: string;
  muallim?: string;
  luggage?: string;
  inclusions: string[];
  exclusions?: string;
  note?: string;
  price?: number;
  priceNote?: string;
  seatsTotal?: number;
  seatsLeft?: number;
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
  departureDate?: Date;
  dates?: { departure?: Date; return?: Date };
  returnNote?: string;
  tier?: "economy" | "standard" | "premium" | "vip";
  durationDays?: number;
  durationText?: string;
  hotelDistance?: string;
  makkahDistance?: string;
  madinahDistance?: string;
  minaArafatStay?: string;
  shiftingType?: "shifting" | "non_shifting";
  makkahHotel?: { name?: string; distance?: string };
  madinahHotel?: { name?: string; distance?: string };
  flightType: "direct" | "transit";
  meals?: string;
  laundry?: boolean;
  specialServices?: string[];
  mealIncluded?: boolean;
  airline?: string;
  flightSchedule?: string;
  muallim?: string;
  luggage?: string;
  inclusions: string[];
  exclusions?: string;
  note?: string;
  price?: number;
  priceNote?: string;
  seatsTotal?: number;
  seatsLeft?: number;
  order?: number;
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

async function withFallback<T>(
  contentType: string,
  load: () => Promise<T>,
  fallback: T,
): Promise<T> {
  try {
    return await load();
  } catch (error) {
    console.error(`Failed to load public ${contentType}`, error);
    return fallback;
  }
}

async function loadActivePackages(
  sortByDeparture = true,
): Promise<PublicPackage[]> {
  await connectToDatabase();
  const items = (await Package.find({ isActive: true })
    .sort({ order: 1 })
    .lean()) as LeanPackage[];

  const orderDifference = (first: LeanPackage, second: LeanPackage) =>
    (first.order ?? 0) - (second.order ?? 0);
  const departureTime = (item: LeanPackage) => {
    const departure = item.departureDate ?? item.dates?.departure;
    const time = departure?.getTime();
    return time !== undefined && Number.isFinite(time) ? time : undefined;
  };

  if (sortByDeparture) {
    items.sort((first, second) => {
      const firstTime = departureTime(first);
      const secondTime = departureTime(second);
      if (firstTime !== undefined && secondTime !== undefined) {
        return firstTime - secondTime || orderDifference(first, second);
      }
      if (firstTime !== undefined) return -1;
      if (secondTime !== undefined) return 1;
      return orderDifference(first, second);
    });
  }

  return items.map((item) => {
    const rawDeparture = item.departureDate ?? item.dates?.departure;
    const departure =
      rawDeparture && Number.isFinite(rawDeparture.getTime())
        ? rawDeparture
        : undefined;
    const returnDate = item.dates?.return;
    const validReturnDate =
      returnDate && Number.isFinite(returnDate.getTime())
        ? returnDate
        : undefined;
    const hotelDistance =
      item.hotelDistance ??
      [item.makkahHotel?.distance, item.madinahHotel?.distance]
        .filter((distance): distance is string => Boolean(distance))
        .join(" / ");
    return {
      id: item._id.toString(),
      title: item.title,
      type: item.type,
      ...(departure ? { departure: departure.toISOString() } : {}),
      ...(validReturnDate ? { return: validReturnDate.toISOString() } : {}),
      ...(item.returnNote ? { returnNote: item.returnNote } : {}),
      ...(item.tier ? { tier: item.tier } : {}),
      durationDays: item.durationDays,
      durationText: item.durationText,
      hotelDistance: hotelDistance || undefined,
      ...((item.makkahDistance ?? item.makkahHotel?.distance)
        ? {
            makkahDistance: item.makkahDistance ?? item.makkahHotel?.distance,
          }
        : {}),
      ...((item.madinahDistance ?? item.madinahHotel?.distance)
        ? {
            madinahDistance:
              item.madinahDistance ?? item.madinahHotel?.distance,
          }
        : {}),
      ...(item.minaArafatStay ? { minaArafatStay: item.minaArafatStay } : {}),
      ...(item.shiftingType ? { shiftingType: item.shiftingType } : {}),
      ...(item.makkahHotel ? { makkahHotel: item.makkahHotel } : {}),
      ...(item.madinahHotel ? { madinahHotel: item.madinahHotel } : {}),
      flightType: item.flightType,
      ...(item.meals ? { meals: item.meals } : {}),
      ...(item.laundry !== undefined ? { laundry: item.laundry } : {}),
      ...(item.specialServices
        ? { specialServices: item.specialServices }
        : {}),
      mealIncluded: item.mealIncluded,
      airline: item.airline,
      flightSchedule: item.flightSchedule,
      muallim: item.muallim,
      luggage: item.luggage,
      inclusions: item.inclusions ?? [],
      ...(item.exclusions ? { exclusions: item.exclusions } : {}),
      ...(item.note ? { note: item.note } : {}),
      price: item.price,
      priceNote: item.priceNote,
      ...(item.seatsTotal !== undefined ? { seatsTotal: item.seatsTotal } : {}),
      ...(item.seatsLeft !== undefined ? { seatsLeft: item.seatsLeft } : {}),
      guideIds: (item.guideIds ?? []).map((id) => id.toString()),
    };
  });
}

export function getActivePackages(): Promise<PublicPackage[]> {
  return withFallback("packages", loadActivePackages, []);
}

export async function getActivePackagesForHomepage(): Promise<{
  packages: PublicPackage[];
  error: boolean;
}> {
  try {
    return { packages: await loadActivePackages(false), error: false };
  } catch (error) {
    console.error("Failed to load public packages", error);
    return { packages: [], error: true };
  }
}

export function getActiveGuides(): Promise<PublicGuide[]> {
  return withFallback(
    "guides",
    async () => {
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
        isFull:
          (bookedTravelers.get(item._id.toString()) ?? 0) >= item.capacity,
      }));
    },
    [],
  );
}

export function getActiveGalleryItems(): Promise<PublicGalleryItem[]> {
  return withFallback(
    "gallery items",
    async () => {
      await connectToDatabase();
      const items = (await GalleryItem.find({ isActive: true })
        .sort({ order: 1, createdAt: -1 })
        .lean()) as unknown as LeanGalleryItem[];

      return items.map((item) => ({
        id: item._id.toString(),
        title: item.title,
        image: item.image,
        alt: item.alt || item.title || "আওফা হজ্জ কাফেলা গ্যালারি ছবি",
        category: item.category,
      }));
    },
    [],
  );
}

export function getActiveFaqs(): Promise<PublicFaq[]> {
  return withFallback(
    "FAQs",
    async () => {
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
    },
    [],
  );
}

export function getActiveChatFaqs(): Promise<PublicChatFaq[]> {
  return withFallback(
    "chat FAQs",
    async () => {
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
    },
    [],
  );
}

export function getPublicSiteSettings(): Promise<PublicSiteSettings> {
  return withFallback(
    "site settings",
    async () => {
      await connectToDatabase();
      const items = await SiteSetting.find().lean();
      return Object.fromEntries(items.map((item) => [item.key, item.value]));
    },
    {},
  );
}

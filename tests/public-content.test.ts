import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { connectToDatabase } from "@/lib/db";
import {
  getActiveChatFaqs,
  getActiveFaqs,
  getActiveGalleryItems,
  getActiveGuides,
  getActivePackages,
  getActivePackagesForHomepage,
  getPublicSiteSettings,
} from "@/services/public-content";
import Package from "@/models/package";

vi.mock("@/lib/db", () => ({
  connectToDatabase: vi.fn(),
}));
vi.mock("@/models/package", () => ({ default: { find: vi.fn() } }));

beforeEach(() => {
  vi.mocked(connectToDatabase).mockRejectedValue(
    new Error("Database unavailable"),
  );
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("public content fallbacks", () => {
  it("returns empty content when the database is unavailable", async () => {
    await expect(
      Promise.all([
        getActivePackages(),
        getActiveGuides(),
        getActiveGalleryItems(),
        getActiveFaqs(),
        getActiveChatFaqs(),
        getPublicSiteSettings(),
      ]),
    ).resolves.toEqual([[], [], [], [], [], {}]);
  });

  it("reports package load failures for the homepage without exposing details", async () => {
    await expect(getActivePackagesForHomepage()).resolves.toEqual({
      packages: [],
      error: true,
    });
  });

  it("preserves admin order for homepage package series", async () => {
    vi.mocked(connectToDatabase).mockResolvedValue(undefined);
    const items = [
      {
        _id: { toString: () => "later-admin-order" },
        title: "রহমত ওমরাহ – ইকোনমি",
        type: "umrah",
        departureDate: new Date("2031-02-01T00:00:00.000Z"),
        flightType: "direct",
        inclusions: [],
        guideIds: [],
        order: 2,
      },
      {
        _id: { toString: () => "first-admin-order" },
        title: "রহমত ওমরাহ – স্ট্যান্ডার্ড",
        type: "umrah",
        departureDate: new Date("2031-01-01T00:00:00.000Z"),
        flightType: "direct",
        inclusions: [],
        guideIds: [],
        order: 1,
      },
    ];
    vi.mocked(Package.find).mockReturnValue({
      sort: () => ({
        lean: () =>
          Promise.resolve([...items].sort((a, b) => a.order - b.order)),
      }),
    } as never);

    const result = await getActivePackagesForHomepage();

    expect(result.error).toBe(false);
    expect(result.packages.map((item) => item.id)).toEqual([
      "first-admin-order",
      "later-admin-order",
    ]);
  });

  it("keeps undated packages after dated packages without inventing fields", async () => {
    vi.mocked(connectToDatabase).mockResolvedValue(undefined);
    vi.mocked(Package.find).mockReturnValue({
      sort: () => ({
        lean: () =>
          Promise.resolve([
            {
              _id: { toString: () => "later" },
              title: "পরের প্যাকেজ",
              type: "hajj",
              departureDate: new Date("2031-02-01T00:00:00.000Z"),
              tier: "premium",
              durationDays: 30,
              makkahDistance: "SAMPLE ONLY - Makkah hotel distance",
              madinahHotel: {
                name: "SAMPLE ONLY - Madinah hotel",
                distance: "SAMPLE ONLY - Madinah distance",
              },
              shiftingType: "non_shifting",
              meals: "SAMPLE ONLY - meals",
              laundry: false,
              specialServices: ["SAMPLE ONLY - special service"],
              flightType: "direct",
              inclusions: [],
              guideIds: [],
              order: 0,
            },
            {
              _id: { toString: () => "undated" },
              title: "তারিখবিহীন প্যাকেজ",
              type: "umrah",
              flightType: "transit",
              inclusions: [],
              guideIds: [],
              order: 2,
            },
            {
              _id: { toString: () => "undated-first" },
              title: "আরেকটি তারিখবিহীন প্যাকেজ",
              type: "umrah",
              flightType: "transit",
              inclusions: [],
              guideIds: [],
              order: 1,
            },
            {
              _id: { toString: () => "invalid-date" },
              title: "অবৈধ তারিখের প্যাকেজ",
              type: "umrah",
              departureDate: new Date("invalid"),
              flightType: "transit",
              inclusions: [],
              guideIds: [],
              order: 0,
            },
            {
              _id: { toString: () => "earlier" },
              title: "আগের প্যাকেজ",
              type: "hajj",
              departureDate: new Date("2031-01-01T00:00:00.000Z"),
              flightType: "direct",
              inclusions: [],
              guideIds: [],
              order: 3,
            },
          ]),
      }),
    } as never);

    const packages = await getActivePackages();

    expect(packages.map((item) => item.id)).toEqual([
      "earlier",
      "later",
      "invalid-date",
      "undated-first",
      "undated",
    ]);
    expect(packages[2]).not.toHaveProperty("departure");
    expect(packages[3]).not.toHaveProperty("departure");
    expect(packages[3]).not.toHaveProperty("seatsTotal");
    expect(packages[3]).not.toHaveProperty("seatsLeft");
    expect(packages[0]).not.toHaveProperty("return");
    expect(packages[1]).toMatchObject({
      tier: "premium",
      durationDays: 30,
      makkahDistance: "SAMPLE ONLY - Makkah hotel distance",
      madinahDistance: "SAMPLE ONLY - Madinah distance",
      shiftingType: "non_shifting",
      meals: "SAMPLE ONLY - meals",
      laundry: false,
      specialServices: ["SAMPLE ONLY - special service"],
    });
    expect(packages[3]).not.toHaveProperty("tier");
    expect(packages[3]).not.toHaveProperty("specialServices");
  });
});

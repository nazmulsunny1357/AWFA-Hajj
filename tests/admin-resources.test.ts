import { beforeEach, describe, expect, it, vi } from "vitest";
import { createAdminResource, updateAdminResource } from "@/lib/adminResources";
import { connectToDatabase } from "@/lib/db";
import Package from "@/models/package";

vi.mock("@/lib/db", () => ({
  connectToDatabase: vi.fn(),
}));
vi.mock("@/models/package", () => ({
  default: {
    create: vi.fn(),
    findById: vi.fn(),
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(connectToDatabase).mockResolvedValue(undefined);
});

describe("admin package resources", () => {
  it("creates packages without date or seat defaults", async () => {
    vi.mocked(Package.create).mockResolvedValue({} as never);

    await createAdminResource("packages", {
      title: "উমরাহ প্যাকেজ",
      type: "umrah",
      flightType: "transit",
    });

    const [created] = vi.mocked(Package.create).mock.calls[0];
    expect(created).not.toHaveProperty("dates");
    expect(created).not.toHaveProperty("departureDate");
    expect(created).not.toHaveProperty("seatsTotal");
    expect(created).not.toHaveProperty("seatsLeft");
  });

  it("passes validated premium package details through to persistence", async () => {
    vi.mocked(Package.create).mockResolvedValue({} as never);

    await createAdminResource("packages", {
      title: "SAMPLE ONLY - প্যাকেজ",
      type: "hajj",
      flightType: "direct",
      tier: "premium",
      durationDays: 25,
      makkahDistance: "SAMPLE ONLY - hotel distance",
      shiftingType: "shifting",
      meals: "SAMPLE ONLY - meal details",
      laundry: true,
      specialServices: ["SAMPLE ONLY - service"],
    });

    expect(vi.mocked(Package.create).mock.calls[0][0]).toMatchObject({
      tier: "premium",
      durationDays: 25,
      makkahDistance: "SAMPLE ONLY - hotel distance",
      shiftingType: "shifting",
      meals: "SAMPLE ONLY - meal details",
      laundry: true,
      specialServices: ["SAMPLE ONLY - service"],
    });
  });

  it("clears date and seat fields when an update submits them blank", async () => {
    const departure = new Date("2031-01-15T00:00:00.000Z");
    const returnDate = new Date("2031-01-25T00:00:00.000Z");
    const item = {
      departureDate: departure,
      dates: { departure, return: returnDate },
      seatsTotal: 10,
      seatsLeft: 8,
      guideIds: [],
      toObject: () => ({
        title: "উমরাহ প্যাকেজ",
        type: "umrah",
        departureDate: departure,
        dates: { departure, return: returnDate },
        flightType: "transit",
        seatsTotal: 10,
        seatsLeft: 8,
        guideIds: [],
      }),
      set: vi.fn(),
      save: vi.fn().mockResolvedValue(undefined),
    };
    vi.mocked(Package.findById).mockReturnValue(Promise.resolve(item) as never);

    await updateAdminResource("packages", "507f1f77bcf86cd799439011", {
      departureDate: "",
      seatsTotal: "",
    });

    expect(item.set).toHaveBeenCalledWith(
      expect.objectContaining({
        departureDate: undefined,
        dates: expect.objectContaining({ departure: undefined }),
        seatsTotal: undefined,
        seatsLeft: undefined,
      }),
    );
    expect(item.save).toHaveBeenCalledOnce();
  });
});

import { describe, expect, it } from "vitest";
import { guideSchema } from "@/validators/guide";
import { inquirySchema } from "@/validators/inquiry";
import { inquirySubmissionSchema } from "@/validators/inquiry-submission";
import { packageUpdateSchema } from "@/validators/admin-resource-updates";
import { packageSchema } from "@/validators/package";

const objectId = "507f1f77bcf86cd799439011";

describe("packageSchema", () => {
  it("accepts a package with optional fields omitted and applies defaults", () => {
    const result = packageSchema.safeParse({
      title: "উমরাহ প্যাকেজ",
      type: "umrah",
      flightType: "transit",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.flightType).toBe("transit");
      expect(result.data.inclusions).toEqual([]);
      expect(result.data.guideIds).toEqual([]);
      expect(result.data.price).toBeUndefined();
      expect(result.data.departureDate).toBeUndefined();
      expect(result.data.seatsTotal).toBeUndefined();
    }
  });

  it("converts blank date and seat fields to undefined", () => {
    const result = packageSchema.safeParse({
      title: "উমরাহ প্যাকেজ",
      type: "umrah",
      flightType: "direct",
      departureDate: "",
      seatsTotal: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.departureDate).toBeUndefined();
      expect(result.data.seatsTotal).toBeUndefined();
    }

    const update = packageUpdateSchema.safeParse({
      departureDate: "",
      seatsTotal: "",
    });
    expect(update.success).toBe(true);
    if (update.success) {
      expect(Object.hasOwn(update.data, "departureDate")).toBe(true);
      expect(Object.hasOwn(update.data, "seatsTotal")).toBe(true);
      expect(update.data.departureDate).toBeUndefined();
      expect(update.data.seatsTotal).toBeUndefined();
    }
  });

  it("requires flight type and validates an optional seat total", () => {
    expect(
      packageSchema.safeParse({
        title: "উমরাহ প্যাকেজ",
        type: "umrah",
      }).success,
    ).toBe(false);
    for (const seatsTotal of ["1.5", "-1"]) {
      expect(
        packageSchema.safeParse({
          title: "উমরাহ প্যাকেজ",
          type: "umrah",
          flightType: "direct",
          seatsTotal,
        }).success,
      ).toBe(false);
    }
    expect(
      packageSchema.safeParse({
        title: "উমরাহ প্যাকেজ",
        type: "umrah",
        flightType: "direct",
        seatsTotal: "0",
      }).success,
    ).toBe(true);
  });

  it("rejects remaining seats greater than the total", () => {
    expect(
      packageSchema.safeParse({
        title: "হজ প্যাকেজ",
        type: "hajj",
        departureDate: "2027-01-15",
        seatsTotal: 10,
        seatsLeft: 11,
      }).success,
    ).toBe(false);
  });

  it("accepts and validates the optional package tier and stay details", () => {
    const result = packageSchema.safeParse({
      title: "প্রিমিয়াম হজ প্যাকেজ",
      type: "hajj",
      flightType: "direct",
      tier: "premium",
      durationDays: "30",
      makkahDistance: "SAMPLE ONLY - hotel distance",
      madinahDistance: "SAMPLE ONLY - hotel distance",
      minaArafatStay: "SAMPLE ONLY - stay details",
      shiftingType: "non_shifting",
      meals: "SAMPLE ONLY - meal details",
      laundry: false,
      specialServices: ["SAMPLE ONLY - service"],
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.tier).toBe("premium");
      expect(result.data.durationDays).toBe(30);
      expect(result.data.laundry).toBe(false);
      expect(result.data.specialServices).toEqual(["SAMPLE ONLY - service"]);
    }

    expect(
      packageSchema.safeParse({
        title: "হজ প্যাকেজ",
        type: "hajj",
        flightType: "direct",
        tier: "luxury",
        shiftingType: "unknown",
        durationDays: 0,
        specialServices: [" "],
      }).success,
    ).toBe(false);
    expect(
      packageUpdateSchema.safeParse({
        tier: "",
        shiftingType: "",
        laundry: "",
      }).success,
    ).toBe(true);
  });
});

describe("guideSchema", () => {
  it("accepts omitted optional profile fields and applies defaults", () => {
    const result = guideSchema.safeParse({
      name: "মো. রহমান",
      role: "হজ গাইড",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.photo).toBe("");
      expect(result.data.languages).toEqual([]);
      expect(result.data.isActive).toBe(false);
    }
  });
});

describe("inquirySubmissionSchema", () => {
  it("accepts an inquiry without optional package, guide, or message fields", () => {
    const result = inquirySubmissionSchema.safeParse({
      name: "পরীক্ষার নাম",
      phone: "01732548837",
      travelers: "2",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.packageId).toBeUndefined();
      expect(result.data.guideId).toBeUndefined();
      expect(result.data.guidePreference).toBe("any");
      expect(result.data.message).toBe("");
    }
  });

  it("requires a guide ID when a specific guide is requested", () => {
    expect(
      inquirySubmissionSchema.safeParse({
        name: "পরীক্ষার নাম",
        phone: "01732548837",
        travelers: 1,
        guidePreference: "specific",
      }).success,
    ).toBe(false);

    expect(
      inquirySubmissionSchema.safeParse({
        name: "পরীক্ষার নাম",
        phone: "01732548837",
        travelers: 1,
        guidePreference: "specific",
        guideId: objectId,
      }).success,
    ).toBe(true);
  });
});

describe("inquirySchema", () => {
  it("accepts omitted optional IDs and applies status and text defaults", () => {
    const result = inquirySchema.safeParse({
      name: "পরীক্ষার নাম",
      phone: "01732548837",
      travelers: 1,
      source: "web",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.packageId).toBeUndefined();
      expect(result.data.guideId).toBeUndefined();
      expect(result.data.status).toBe("new");
      expect(result.data.notes).toBe("");
    }
  });
});

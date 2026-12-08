import { describe, expect, it } from "vitest";
import { guideSchema } from "@/validators/guide";
import { inquirySchema } from "@/validators/inquiry";
import { inquirySubmissionSchema } from "@/validators/inquiry-submission";
import { packageSchema } from "@/validators/package";

const objectId = "507f1f77bcf86cd799439011";

describe("packageSchema", () => {
  it("accepts a package with optional fields omitted and applies defaults", () => {
    const result = packageSchema.safeParse({
      title: "উমরাহ প্যাকেজ",
      type: "umrah",
      departureDate: "2027-01-15",
      seatsTotal: 20,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.flightType).toBe("transit");
      expect(result.data.inclusions).toEqual([]);
      expect(result.data.guideIds).toEqual([]);
      expect(result.data.price).toBeUndefined();
    }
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

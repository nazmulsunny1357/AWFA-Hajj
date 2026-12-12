import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/inquiries/route";
import { sendInquiryNotification } from "@/lib/inquiryNotification";
import { rateLimit } from "@/lib/rateLimit";
import Guide from "@/models/guide";
import Inquiry from "@/models/inquiry";
import Package from "@/models/package";

vi.mock("@/lib/db", () => ({
  connectToDatabase: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@/lib/rateLimit", () => ({
  rateLimit: vi.fn(),
}));
vi.mock("@/lib/inquiryNotification", () => ({
  sendInquiryNotification: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@/models/guide", () => ({ default: { findById: vi.fn() } }));
vi.mock("@/models/inquiry", () => ({
  default: {
    aggregate: vi.fn(),
    create: vi.fn(),
  },
}));
vi.mock("@/models/package", () => ({ default: { findById: vi.fn() } }));

const id = "507f1f77bcf86cd799439011";
const allowed = { allowed: true, remaining: 4, resetAt: Date.now() + 60_000 };

function requestWith(body: Record<string, unknown>) {
  return new Request("https://example.test/api/inquiries", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": "198.51.100.8",
    },
    body: JSON.stringify(body),
  });
}

function submission(overrides: Record<string, unknown> = {}) {
  return {
    name: "পরীক্ষার নাম",
    phone: "01732548837",
    travelers: 1,
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(rateLimit).mockResolvedValue(allowed);
  vi.mocked(Inquiry.aggregate).mockReturnValue(Promise.resolve([]) as never);
  vi.mocked(Inquiry.create).mockResolvedValue({
    _id: { toString: () => id },
  } as never);
});

describe("POST /api/inquiries", () => {
  it("returns 429 when the caller exceeds the rate limit", async () => {
    vi.mocked(rateLimit).mockResolvedValue({
      allowed: false,
      remaining: 0,
      resetAt: Date.now() + 60_000,
    });

    const response = await POST(requestWith(submission()));

    expect(response.status).toBe(429);
    expect(Inquiry.create).not.toHaveBeenCalled();
  });

  it("rejects a filled honeypot without saving the inquiry", async () => {
    const response = await POST(
      requestWith(submission({ website: "spam.example" })),
    );

    expect(response.status).toBe(400);
    expect(Inquiry.create).not.toHaveBeenCalled();
  });

  it("rejects bookings for inactive packages", async () => {
    vi.mocked(Package.findById).mockReturnValue({
      select: () => ({
        lean: () => Promise.resolve({ isActive: false, seatsLeft: 5 }),
      }),
    } as never);

    const response = await POST(requestWith(submission({ packageId: id })));

    expect(response.status).toBe(409);
    expect(Inquiry.create).not.toHaveBeenCalled();
  });

  it("accepts package inquiries when no seat capacity is specified", async () => {
    vi.mocked(Package.findById).mockReturnValue({
      select: () => ({
        lean: () =>
          Promise.resolve({
            isActive: true,
            title: "উমরাহ প্যাকেজ",
          }),
      }),
    } as never);

    const response = await POST(requestWith(submission({ packageId: id })));

    expect(response.status).toBe(201);
    expect(Inquiry.create).toHaveBeenCalledOnce();
  });

  it("rejects a guide whose capacity is already full", async () => {
    vi.mocked(Guide.findById).mockReturnValue({
      select: () => ({
        lean: () =>
          Promise.resolve({
            _id: id,
            capacity: 5,
            isActive: true,
            name: "পরীক্ষার গাইড",
          }),
      }),
    } as never);
    vi.mocked(Inquiry.aggregate).mockReturnValue(
      Promise.resolve([{ travelers: 5 }]) as never,
    );

    const response = await POST(
      requestWith(submission({ guideId: id, guidePreference: "specific" })),
    );

    expect(response.status).toBe(409);
    expect(Inquiry.create).not.toHaveBeenCalled();
  });

  it("accepts an available guide and saves the full inquiry", async () => {
    vi.mocked(Guide.findById).mockReturnValue({
      select: () => ({
        lean: () =>
          Promise.resolve({
            _id: id,
            capacity: 5,
            isActive: true,
            name: "পরীক্ষার গাইড",
          }),
      }),
    } as never);
    vi.mocked(Inquiry.aggregate).mockReturnValue(
      Promise.resolve([{ travelers: 2 }]) as never,
    );

    const response = await POST(
      requestWith(submission({ guideId: id, guidePreference: "specific" })),
    );

    expect(response.status).toBe(201);
    expect(Inquiry.create).toHaveBeenCalledWith(
      expect.objectContaining({ guideId: id, guidePreference: "specific" }),
    );
    expect(sendInquiryNotification).toHaveBeenCalledOnce();
  });
});

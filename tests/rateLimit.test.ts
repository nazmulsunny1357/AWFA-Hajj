import mongoose from "mongoose";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getClientIp, rateLimit } from "@/lib/rateLimit";

vi.mock("@/lib/db", () => ({
  connectToDatabase: vi.fn().mockResolvedValue(undefined),
}));

describe("getClientIp", () => {
  it("uses the first valid forwarded address", () => {
    const request = new Request("https://example.test", {
      headers: { "x-forwarded-for": "198.51.100.8, 203.0.113.4" },
    });

    expect(getClientIp(request)).toBe("198.51.100.8");
  });

  it("falls back when the forwarded value is not an IP address", () => {
    const request = new Request("https://example.test", {
      headers: { "x-forwarded-for": "not-an-ip" },
    });

    expect(getClientIp(request)).toBe("unknown");
  });
});

describe("rateLimit", () => {
  let count = 0;

  beforeEach(() => {
    count = 0;
    const model = mongoose.models.RateLimitWindow;
    if (!model) throw new Error("RateLimitWindow model was not registered");

    vi.spyOn(model, "init").mockImplementation(
      () => Promise.resolve(model) as never,
    );
    vi.spyOn(model, "findOneAndUpdate").mockImplementation(
      () =>
        ({
          lean: () => Promise.resolve({ count: ++count }),
        }) as never,
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("allows up to the configured count and rejects further requests", async () => {
    const request = new Request("https://example.test", {
      headers: { "x-forwarded-for": "198.51.100.8" },
    });
    const options = { limit: 2, windowMs: 60_000 };

    const first = await rateLimit(request, "/test", options);
    const second = await rateLimit(request, "/test", options);
    const third = await rateLimit(request, "/test", options);

    expect(first).toMatchObject({ allowed: true, remaining: 1 });
    expect(second).toMatchObject({ allowed: true, remaining: 0 });
    expect(third).toMatchObject({ allowed: false, remaining: 0 });
    expect(first.resetAt).toBeGreaterThan(Date.now());
  });
});

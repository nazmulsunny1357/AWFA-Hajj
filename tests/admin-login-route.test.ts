import { beforeEach, describe, expect, it, vi } from "vitest";
import bcrypt from "bcryptjs";
import { POST } from "@/app/api/admin/login/route";
import { rateLimit } from "@/lib/rateLimit";
import Admin from "@/models/admin";

vi.mock("bcryptjs", () => ({
  default: { compare: vi.fn() },
}));
vi.mock("@/lib/adminAuth", () => ({
  ADMIN_SESSION_COOKIE: "awfa-admin-session",
  createAdminToken: vi.fn(),
}));
vi.mock("@/lib/db", () => ({
  connectToDatabase: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@/lib/rateLimit", () => ({
  rateLimit: vi.fn(),
}));
vi.mock("@/models/admin", () => ({
  default: { findOne: vi.fn() },
}));

function loginRequest() {
  return new Request("https://example.test/api/admin/login", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": "198.51.100.9",
    },
    body: JSON.stringify({
      email: "admin@example.test",
      password: "wrong-password",
    }),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(rateLimit).mockResolvedValue({
    allowed: true,
    remaining: 4,
    resetAt: Date.now() + 60_000,
  });
});

describe("POST /api/admin/login", () => {
  it("returns unauthorized for a wrong password", async () => {
    vi.mocked(Admin.findOne).mockReturnValue({
      select: () =>
        Promise.resolve({
          isActive: true,
          passwordHash: "bcrypt-hash",
        }),
    } as never);
    vi.mocked(bcrypt.compare).mockImplementation(() => Promise.resolve(false));

    const response = await POST(loginRequest());

    expect(response.status).toBe(401);
    expect(bcrypt.compare).toHaveBeenCalledWith(
      "wrong-password",
      "bcrypt-hash",
    );
  });

  it("returns 429 when the login rate limit is reached", async () => {
    vi.mocked(rateLimit).mockResolvedValue({
      allowed: false,
      remaining: 0,
      resetAt: Date.now() + 60_000,
    });

    const response = await POST(loginRequest());

    expect(response.status).toBe(429);
    expect(Admin.findOne).not.toHaveBeenCalled();
  });
});

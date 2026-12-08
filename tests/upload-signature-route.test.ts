import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/admin/upload-signature/route";
import { ADMIN_SESSION_COOKIE, createAdminToken } from "@/lib/adminAuth";
import { readAdminJsonBody } from "@/lib/adminApi";

vi.mock("@/lib/adminApi", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/adminApi")>();
  return { ...actual, readAdminJsonBody: vi.fn() };
});

function uploadRequest(token?: string) {
  return new NextRequest("https://example.test/api/admin/upload-signature", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(token ? { cookie: `${ADMIN_SESSION_COOKIE}=${token}` } : {}),
    },
  });
}

async function authenticatedRequest() {
  const token = await createAdminToken({
    id: "507f1f77bcf86cd799439011",
    email: "admin@example.test",
    name: "Vitest Admin",
    role: "admin",
  });
  return uploadRequest(token);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/admin/upload-signature", () => {
  it("requires an admin JWT", async () => {
    const response = await POST(uploadRequest());

    expect(response.status).toBe(401);
    expect(readAdminJsonBody).not.toHaveBeenCalled();
  });

  it("rejects unsupported image types", async () => {
    vi.mocked(readAdminJsonBody).mockResolvedValue({
      kind: "ok",
      value: { contentType: "image/gif", size: 1024 },
    });

    const response = await POST(await authenticatedRequest());

    expect(response.status).toBe(400);
  });

  it("rejects images larger than five MiB", async () => {
    vi.mocked(readAdminJsonBody).mockResolvedValue({
      kind: "ok",
      value: { contentType: "image/png", size: 5 * 1024 * 1024 + 1 },
    });

    const response = await POST(await authenticatedRequest());

    expect(response.status).toBe(400);
  });
});

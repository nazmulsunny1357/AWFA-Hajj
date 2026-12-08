import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { connectToDatabase } from "@/lib/db";
import {
  getActiveChatFaqs,
  getActiveFaqs,
  getActiveGalleryItems,
  getActiveGuides,
  getActivePackages,
  getPublicSiteSettings,
} from "@/services/public-content";

vi.mock("@/lib/db", () => ({
  connectToDatabase: vi.fn(),
}));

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
});

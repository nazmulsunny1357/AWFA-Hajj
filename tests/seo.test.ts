import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { metadata as adminMetadata } from "@/app/admin/layout";
import { metadata as homepageMetadata } from "@/app/page";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

describe("SEO metadata routes", () => {
  it("uses SITE_URL for the canonical sitemap URL", () => {
    process.env.SITE_URL = "https://agency.example.test";

    expect(sitemap()).toEqual([{ url: "https://agency.example.test/" }]);
  });

  it("disallows admin pages and admin APIs", () => {
    process.env.SITE_URL = "https://agency.example.test";

    expect(robots()).toMatchObject({
      rules: {
        disallow: ["/admin", "/api/admin"],
      },
      sitemap: "https://agency.example.test/sitemap.xml",
    });
  });

  it("sets canonical, Open Graph, and Twitter metadata with a real image", () => {
    expect(homepageMetadata).toMatchObject({
      alternates: { canonical: "https://awfa.example.test/" },
      openGraph: {
        url: "https://awfa.example.test/",
        images: [
          {
            url: "https://awfa.example.test/images/hero-kaaba-night.png",
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        images: ["https://awfa.example.test/images/hero-kaaba-night.png"],
      },
    });
    expect(
      existsSync(
        join(process.cwd(), "public", "images", "hero-kaaba-night.png"),
      ),
    ).toBe(true);
  });

  it("keeps all nested admin pages noindex and nofollow", () => {
    expect(adminMetadata.robots).toEqual({ index: false, follow: false });
  });
});

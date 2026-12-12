import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { metadata as adminMetadata } from "@/app/admin/layout";
import manifest from "@/app/manifest";
import { metadata as homepageMetadata } from "@/app/page";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { getSiteUrl } from "@/lib/site-url";

describe("SEO metadata routes", () => {
  it("uses SITE_URL for the canonical sitemap URL", () => {
    process.env.SITE_URL = "https://agency.example.test";

    expect(sitemap()).toEqual([{ url: "https://agency.example.test/" }]);
  });

  it("does not generate absolute URLs without SITE_URL", () => {
    const siteUrl = process.env.SITE_URL;
    delete process.env.SITE_URL;

    try {
      expect(() => getSiteUrl("/")).toThrow(
        "SITE_URL is required to generate absolute URLs.",
      );
    } finally {
      if (siteUrl === undefined) {
        delete process.env.SITE_URL;
      } else {
        process.env.SITE_URL = siteUrl;
      }
    }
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
    expect(adminMetadata.title).toEqual({ absolute: "AWFA Hajj Kafela" });
    expect(adminMetadata.robots).toEqual({ index: false, follow: false });
  });

  it("uses a short brand-first homepage title", () => {
    expect(homepageMetadata.title).toEqual({
      absolute: "আওফা হজ্জ কাফেলা | হজ্জ ও ওমরাহ সেবা",
    });
  });

  it("publishes the branded install manifest and app icons", () => {
    expect(manifest()).toMatchObject({
      name: "আওফা হজ্জ কাফেলা",
      short_name: "AWFA",
      theme_color: "#0B3D2E",
      background_color: "#06140F",
      icons: [
        { src: "/favicon.ico", sizes: "16x16 32x32 48x48" },
        { src: "/icon.png", sizes: "512x512" },
        { src: "/apple-icon.png", sizes: "180x180" },
      ],
    });
    for (const file of [
      "icon.svg",
      "icon.png",
      "apple-icon.png",
      "favicon.ico",
    ]) {
      expect(existsSync(join(process.cwd(), "app", file))).toBe(true);
    }
  });
});

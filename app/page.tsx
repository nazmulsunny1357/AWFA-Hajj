import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import ChatWidget from "@/components/chat-widget";
import InquiryForm from "@/components/inquiry-form";
import LandingHeader from "@/components/landing-header";
import LandingHero from "@/components/landing-hero";
import JourneyTimeline from "@/components/journey-timeline";
import TrustMarquee from "@/components/trust-marquee";
import {
  FaqSection,
  FinalCtaSection,
  GallerySection,
  GuidesSection,
  PackagesSection,
  ServicesSection,
  SiteFooter,
} from "@/components/landing-sections";
import {
  getActiveFaqs,
  getActiveGalleryItems,
  getActiveGuides,
  getActivePackagesForHomepage,
  getPublicSiteSettings,
} from "@/services/public-content";
import { CALL_PHONE_E164 } from "@/components/cta/contact-info";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 60;

const pageTitle = "হজ ও উমরাহ যাত্রায় বিশ্বস্ত সহযোগী";
const pageDescription =
  "আওফা হজ কাফেলা, আফতাবনগর, ঢাকা — হজ ও উমরাহ যাত্রা-সংক্রান্ত তথ্য ও যোগাযোগ।";
const ogImage = getSiteUrl("/images/hero-kaaba-night.png");

export const metadata: Metadata = {
  title: { absolute: "আওফা হজ্জ কাফেলা | হজ্জ ও ওমরাহ সেবা" },
  description: pageDescription,
  alternates: { canonical: getSiteUrl("/") },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: getSiteUrl("/"),
    siteName: "AWFA Hajj Kafela",
    locale: "bn_BD",
    type: "website",
    images: [{ url: ogImage, alt: "পবিত্র কাবা শরিফের ছবি" }],
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
    images: [ogImage],
  },
};

const travelAgencyStructuredData = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  name: "AWFA Hajj Kafela",
  telephone: CALL_PHONE_E164,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Aftabnagar",
    addressLocality: "Dhaka",
    addressCountry: "BD",
  },
  url: getSiteUrl("/"),
  image: ogImage,
};

export default async function Home() {
  const hasTalbiyahAudio = existsSync(
    join(process.cwd(), "public", "talbiyah.mp3"),
  );
  const [packageResult, guides, gallery, faqs, settings] = await Promise.all([
    getActivePackagesForHomepage(),
    getActiveGuides(),
    getActiveGalleryItems(),
    getActiveFaqs(),
    getPublicSiteSettings(),
  ]);

  const agencyName =
    typeof settings.agencyName === "string"
      ? settings.agencyName
      : "আওফা হজ কাফেলা";

  return (
    <InquiryForm packages={packageResult.packages} guides={guides}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(travelAgencyStructuredData).replace(
            /</g,
            "\\u003c",
          ),
        }}
      />
      <main className="public-site min-h-screen overflow-clip bg-night font-sans text-ivory">
        <LandingHeader agencyName={agencyName} />
        <LandingHero audioAvailable={hasTalbiyahAudio} />
        <TrustMarquee />
        <ServicesSection />
        <PackagesSection
          packages={packageResult.packages}
          error={packageResult.error}
        />
        <JourneyTimeline />
        <GuidesSection guides={guides} />
        <GallerySection gallery={gallery} />
        <FaqSection faqs={faqs} />
        <FinalCtaSection />
        <SiteFooter agencyName={agencyName} />
      </main>
      <ChatWidget />
    </InquiryForm>
  );
}

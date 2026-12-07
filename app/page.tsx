import ChatWidget from "@/components/chat-widget";
import {
  StickyContactBar,
  FloatingContactButtons,
} from "@/components/contact-actions";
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
  getActivePackages,
  getPublicSiteSettings,
} from "@/services/public-content";

export const revalidate = 60;

export default async function Home() {
  const [packages, guides, gallery, faqs, settings] = await Promise.all([
    getActivePackages(),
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
    <InquiryForm packages={packages} guides={guides}>
      <main className="public-site min-h-screen overflow-clip bg-night font-sans text-ivory">
        <LandingHeader agencyName={agencyName} />
        <LandingHero />
        <TrustMarquee />
        <ServicesSection />
        <PackagesSection packages={packages} />
        <JourneyTimeline />
        <GuidesSection guides={guides} />
        <GallerySection gallery={gallery} />
        <FaqSection faqs={faqs} />
        <FinalCtaSection />
        <SiteFooter agencyName={agencyName} />
      </main>
      <StickyContactBar />
      <FloatingContactButtons />
      <ChatWidget />
    </InquiryForm>
  );
}

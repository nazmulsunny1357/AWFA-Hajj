import { NextResponse } from "next/server";
import { serverError } from "@/lib/apiResponse";
import {
  getActiveChatFaqs,
  getActiveFaqs,
  getActiveGalleryItems,
  getActiveGuides,
  getActivePackages,
  getPublicSiteSettings,
} from "@/services/public-content";

export const runtime = "nodejs";
export const revalidate = 60;

export async function GET() {
  try {
    const [packages, guides, gallery, faqs, chatFaqs, settings] =
      await Promise.all([
        getActivePackages(),
        getActiveGuides(),
        getActiveGalleryItems(),
        getActiveFaqs(),
        getActiveChatFaqs(),
        getPublicSiteSettings(),
      ]);

    return NextResponse.json({
      success: true,
      data: { packages, guides, gallery, faqs, chatFaqs, settings },
    });
  } catch (error) {
    console.error("Failed to load public content", error);
    return serverError("সার্ভারে সমস্যা হয়েছে");
  }
}

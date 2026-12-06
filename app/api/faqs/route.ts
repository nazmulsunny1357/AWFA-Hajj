import { ok, serverError } from "@/lib/apiResponse";
import { getActiveFaqs } from "@/services/faqService";

export const dynamic = "force-dynamic";

const cacheHeaders = {
  "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
};

export async function GET() {
  try {
    return ok(await getActiveFaqs(), 200, cacheHeaders);
  } catch (error) {
    console.error("GET /api/faqs failed", error);
    return serverError();
  }
}

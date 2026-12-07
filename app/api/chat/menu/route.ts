import { NextResponse } from "next/server";
import { serverError } from "@/lib/apiResponse";
import { CHAT_FAQ_CATEGORIES } from "@/lib/chat-faq";
import { connectToDatabase } from "@/lib/db";
import ChatFaq from "@/models/chat-faq";

export const runtime = "nodejs";

export async function GET() {
  try {
    await connectToDatabase();
    const items = await ChatFaq.find({ isActive: true })
      .select("category question order")
      .sort({ order: 1, question: 1 })
      .lean();

    return NextResponse.json(
      {
        success: true,
        data: {
          categories: CHAT_FAQ_CATEGORIES,
          items: items.map((item) => ({
            id: item._id.toString(),
            category: item.category,
            question: item.question,
          })),
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Failed to load chat menu", error);
    return serverError("চ্যাটের তথ্য লোড করা যায়নি");
  }
}

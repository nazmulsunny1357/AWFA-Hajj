import { NextResponse } from "next/server";
import { z } from "zod";
import { badRequest, serverError, tooMany } from "@/lib/apiResponse";
import {
  CHAT_FAQ_MATCH_THRESHOLD,
  normalizeChatText,
  scoreChatFaq,
} from "@/lib/chat-faq";
import { connectToDatabase } from "@/lib/db";
import { rateLimit } from "@/lib/rateLimit";
import ChatFaq from "@/models/chat-faq";
import UnansweredQuestion from "@/models/unanswered-question";
import { getActiveGuides, getActivePackages } from "@/services/public-content";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 4096;
const FALLBACK_ANSWER = "এই তথ্যটি অফিস থেকে নিশ্চিত করুন";
const chatAskSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1)
    .refine((text) => Array.from(text).length <= 200)
    .refine((text) => normalizeChatText(text).length > 0),
});

type BodyReadResult =
  | { kind: "ok"; text: string }
  | { kind: "too-large" }
  | { kind: "invalid" };

async function readRequestBody(request: Request): Promise<BodyReadResult> {
  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength)) return { kind: "invalid" };
    if (Number(contentLength) > MAX_BODY_BYTES) return { kind: "too-large" };
  }
  if (!request.body) return { kind: "invalid" };

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        await reader.cancel();
        return { kind: "too-large" };
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { kind: "ok", text: new TextDecoder().decode(body) };
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

async function recordUnansweredQuestion(
  question: string,
  normalizedQuestion: string,
) {
  await UnansweredQuestion.init();
  const now = new Date();
  const update = () =>
    UnansweredQuestion.updateOne(
      { normalizedQuestion },
      {
        $set: { question, lastAskedAt: now },
        $setOnInsert: {
          normalizedQuestion,
          source: "chat",
          status: "new",
          answer: "",
          count: 0,
        },
        $inc: { count: 1 },
      },
      { upsert: true, setDefaultsOnInsert: false },
    );

  try {
    await update();
  } catch (error) {
    if (!isDuplicateKeyError(error)) throw error;
    await UnansweredQuestion.updateOne(
      { normalizedQuestion },
      { $set: { question, lastAskedAt: now }, $inc: { count: 1 } },
    );
  }
}

export async function POST(request: Request) {
  try {
    const limit = await rateLimit(request, "/api/chat/ask", {
      limit: 30,
      windowMs: 10 * 60 * 1000,
    });
    if (!limit.allowed) {
      return tooMany(
        "অনেক প্রশ্ন করা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
        Math.ceil((limit.resetAt - Date.now()) / 1000),
      );
    }

    const bodyResult = await readRequestBody(request);
    if (bodyResult.kind === "too-large") {
      return NextResponse.json(
        { success: false, error: "অনুরোধের তথ্যের আকার সীমা ছাড়িয়েছে" },
        { status: 413 },
      );
    }
    if (bodyResult.kind === "invalid") {
      return badRequest("প্রশ্নের তথ্য সঠিক নয়");
    }

    let payload: unknown;
    try {
      payload = JSON.parse(bodyResult.text);
    } catch {
      return badRequest("অনুরোধের তথ্য বৈধ JSON নয়");
    }

    const parsed = chatAskSchema.safeParse(payload);
    if (!parsed.success) return badRequest("প্রশ্নটি ২০০ অক্ষরের মধ্যে লিখুন");

    await connectToDatabase();
    const entries = await ChatFaq.find({ isActive: true })
      .select("category question answer keywords order actionType")
      .sort({ order: 1 })
      .lean();
    const bestMatch = entries
      .map((entry) => ({
        entry,
        score: scoreChatFaq(parsed.data.text, entry),
      }))
      .sort((left, right) => right.score - left.score)[0];

    if (!bestMatch || bestMatch.score < CHAT_FAQ_MATCH_THRESHOLD) {
      await recordUnansweredQuestion(
        parsed.data.text,
        normalizeChatText(parsed.data.text),
      );
      return NextResponse.json({
        success: true,
        data: {
          answer: FALLBACK_ANSWER,
          actionType: "show_contact",
          packages: [],
          guides: [],
        },
      });
    }

    const { entry } = bestMatch;
    const [packages, guides] = await Promise.all([
      entry.actionType === "show_packages" ? getActivePackages() : [],
      entry.actionType === "show_guides" ? getActiveGuides() : [],
    ]);

    return NextResponse.json({
      success: true,
      data: {
        answer: entry.answer,
        actionType: entry.actionType,
        packages,
        guides,
      },
    });
  } catch (error) {
    console.error("Failed to answer chat question", error);
    return serverError("প্রশ্নের উত্তর দেওয়া যায়নি");
  }
}

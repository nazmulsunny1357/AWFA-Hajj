import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/chat/ask/route";
import { normalizeChatText, scoreChatFaq } from "@/lib/chat-faq";
import { rateLimit } from "@/lib/rateLimit";
import ChatFaq from "@/models/chat-faq";
import UnansweredQuestion from "@/models/unanswered-question";

vi.mock("@/lib/db", () => ({
  connectToDatabase: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@/lib/rateLimit", () => ({
  rateLimit: vi.fn(),
}));
vi.mock("@/models/chat-faq", () => ({
  default: { find: vi.fn() },
}));
vi.mock("@/models/unanswered-question", () => ({
  default: { init: vi.fn(), updateOne: vi.fn() },
}));
vi.mock("@/services/public-content", () => ({
  getActiveGuides: vi.fn(),
  getActivePackages: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(rateLimit).mockResolvedValue({
    allowed: true,
    remaining: 29,
    resetAt: Date.now() + 60_000,
  });
  vi.mocked(ChatFaq.find).mockReturnValue({
    select: () => ({
      sort: () => ({ lean: () => Promise.resolve([]) }),
    }),
  } as never);
  vi.mocked(UnansweredQuestion.init).mockResolvedValue(
    UnansweredQuestion as never,
  );
  vi.mocked(UnansweredQuestion.updateOne).mockResolvedValue({} as never);
});

describe("rule-based chat matching", () => {
  it("normalizes Bengali numerals and scores a matching FAQ", () => {
    const question = {
      question: "যোগাযোগের ফোন নম্বর কী?",
      keywords: ["ফোন", "নম্বর", "যোগাযোগ", "phone", "contact number"],
    };

    expect(normalizeChatText("ফোন ০১৭৩")).toBe("ফোন 0173");
    expect(scoreChatFaq("phone contact number", question)).toBeGreaterThan(
      0.52,
    );
    expect(scoreChatFaq("unrelated xyz", question)).toBe(0);
  });

  it("returns the known fallback for unmatched questions", async () => {
    const response = await POST(
      new Request("https://example.test/api/chat/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: "unrelated xyz" }),
      }),
    );
    const result = (await response.json()) as {
      data: { answer: string; actionType: string; packages: unknown[] };
    };

    expect(result.data).toEqual({
      answer: "এই তথ্যটি অফিস থেকে নিশ্চিত করুন",
      actionType: "show_contact",
      packages: [],
      guides: [],
    });
    expect(UnansweredQuestion.updateOne).toHaveBeenCalledOnce();
  });
});

import { z } from "zod";
import { nonEmptyString } from "./common";
import { CHAT_FAQ_ACTION_TYPES, CHAT_FAQ_CATEGORIES } from "@/lib/chat-faq";

export const chatFaqSchema = z.object({
  category: z.enum(CHAT_FAQ_CATEGORIES),
  question: nonEmptyString,
  answer: nonEmptyString,
  keywords: z.array(nonEmptyString).default([]),
  isActive: z.boolean().default(false),
  order: z.coerce.number().int().default(0),
  actionType: z.enum(CHAT_FAQ_ACTION_TYPES).default("none"),
});

export type ChatFaqInput = z.infer<typeof chatFaqSchema>;

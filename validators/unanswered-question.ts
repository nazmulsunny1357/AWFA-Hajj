import { z } from "zod";
import { nonEmptyString } from "./common";

export const unansweredQuestionSchema = z.object({
  question: nonEmptyString,
  normalizedQuestion: nonEmptyString,
  source: z.enum(["web", "chat"]).default("chat"),
  status: z.enum(["new", "reviewed", "answered"]).default("new"),
  answer: z.string().default(""),
  count: z.coerce.number().int().min(1).default(1),
  lastAskedAt: z.coerce.date().default(() => new Date()),
});

export type UnansweredQuestionInput = z.infer<typeof unansweredQuestionSchema>;

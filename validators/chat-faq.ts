import { z } from "zod";
import { nonEmptyString } from "./common";

export const chatFaqSchema = z.object({
  question: nonEmptyString,
  answer: nonEmptyString,
  keywords: z.array(nonEmptyString).default([]),
  isActive: z.boolean().default(false),
  order: z.coerce.number().int().default(0),
});

export type ChatFaqInput = z.infer<typeof chatFaqSchema>;

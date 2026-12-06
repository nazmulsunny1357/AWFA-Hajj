import { z } from "zod";
import { nonEmptyString } from "./common";

export const faqSchema = z.object({
  question: nonEmptyString,
  answer: nonEmptyString,
  category: z.string().trim().default("general"),
  order: z.coerce.number().int().default(0),
  isActive: z.boolean().default(false),
});

export type FaqInput = z.infer<typeof faqSchema>;

import { z } from "zod";
import { nonEmptyString, nonNegativeInteger } from "./common";

export const guideSchema = z.object({
  name: nonEmptyString,
  photo: z.string().trim().default(""),
  role: z.string().trim().default(""),
  bio: z.string().default(""),
  languages: z.array(nonEmptyString).default([]),
  experienceYears: nonNegativeInteger.default(0),
  tripsCount: nonNegativeInteger.default(0),
  phone: z.string().trim().default(""),
  capacity: nonNegativeInteger.default(0),
  isActive: z.boolean().default(false),
  order: z.coerce.number().int().default(0),
});

export type GuideInput = z.infer<typeof guideSchema>;

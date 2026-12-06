import { z } from "zod";
import { nonEmptyString, nonNegativeInteger } from "./common";

export const rateLimitSchema = z
  .object({
    key: nonEmptyString,
    count: nonNegativeInteger.default(0),
    windowStart: z.coerce.date(),
    expiresAt: z.coerce.date(),
  })
  .refine((rateLimit) => rateLimit.expiresAt > rateLimit.windowStart, {
    message: "Expiry must be after the rate-limit window start",
    path: ["expiresAt"],
  });

export type RateLimitInput = z.infer<typeof rateLimitSchema>;

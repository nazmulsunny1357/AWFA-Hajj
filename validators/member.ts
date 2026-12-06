import { z } from "zod";
import { nonEmptyString, objectIdSchema } from "./common";

export const memberSchema = z.object({
  name: nonEmptyString,
  phone: nonEmptyString,
  email: z
    .email()
    .trim()
    .transform((email) => email.toLowerCase())
    .optional(),
  packageId: objectIdSchema.optional(),
  inquiryId: objectIdSchema.optional(),
  status: z.enum(["active", "completed", "cancelled"]).default("active"),
});

export type MemberInput = z.infer<typeof memberSchema>;

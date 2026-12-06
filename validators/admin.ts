import { z } from "zod";
import { nonEmptyString } from "./common";

export const adminSchema = z.object({
  name: nonEmptyString,
  email: z
    .email()
    .trim()
    .transform((email) => email.toLowerCase()),
  passwordHash: nonEmptyString,
  role: z.enum(["admin", "editor"]).default("admin"),
  isActive: z.boolean().default(true),
  lastLoginAt: z.coerce.date().optional(),
});

export type AdminInput = z.infer<typeof adminSchema>;

import { z } from "zod";

export const inquiryAdminUpdateSchema = z
  .object({
    status: z.enum(["new", "contacted", "confirmed", "cancelled"]).optional(),
    notes: z.string().trim().max(4000).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required",
  });

export const inquiryListQuerySchema = z.object({
  search: z.string().trim().max(100).default(""),
  status: z.enum(["new", "contacted", "confirmed", "cancelled"]).optional(),
  guide: z
    .string()
    .regex(/^[\da-f]{24}$/i)
    .optional(),
  package: z
    .string()
    .regex(/^[\da-f]{24}$/i)
    .optional(),
  source: z.enum(["web", "chat"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

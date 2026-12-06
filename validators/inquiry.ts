import { z } from "zod";
import { nonEmptyString, objectIdSchema } from "./common";

export const inquirySchema = z
  .object({
    name: nonEmptyString,
    phone: nonEmptyString,
    packageId: objectIdSchema.optional(),
    guideId: objectIdSchema.optional(),
    guidePreference: z.enum(["specific", "any"]).default("any"),
    travelers: z.coerce.number().int().min(1),
    message: z.string().default(""),
    source: z.enum(["web", "chat"]),
    status: z
      .enum(["new", "contacted", "confirmed", "cancelled"])
      .default("new"),
    notes: z.string().default(""),
  })
  .refine(
    (inquiry) =>
      inquiry.guidePreference !== "specific" || inquiry.guideId !== undefined,
    {
      message: "A guide is required for a specific guide preference",
      path: ["guideId"],
    },
  );

export type InquiryInput = z.infer<typeof inquirySchema>;

import { z } from "zod";
import { objectIdSchema } from "./common";

const plainText = (maxLength: number) =>
  z
    .string()
    .transform((value) =>
      value
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
        .trim(),
    )
    .pipe(z.string().max(maxLength));

export const inquirySubmissionSchema = z
  .object({
    name: plainText(100).pipe(z.string().min(1)),
    phone: z
      .string()
      .trim()
      .max(14)
      .regex(/^(?:\+?88)?01[3-9]\d{8}$/, "Invalid Bangladesh phone number"),
    packageId: objectIdSchema.optional(),
    guideId: objectIdSchema.optional(),
    guidePreference: z.enum(["specific", "any"]).default("any"),
    travelers: z.coerce.number().int().min(1),
    message: plainText(2000).default(""),
    source: z.enum(["web", "chat"]).default("web"),
    website: z.string().max(200).optional(),
  })
  .refine(
    (inquiry) =>
      inquiry.guidePreference !== "specific" || inquiry.guideId !== undefined,
    {
      message: "A guide is required for a specific guide preference",
      path: ["guideId"],
    },
  );

export type InquirySubmissionInput = z.infer<typeof inquirySubmissionSchema>;

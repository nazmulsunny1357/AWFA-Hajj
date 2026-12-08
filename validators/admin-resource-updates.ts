import { z } from "zod";
import { chatFaqSchema } from "./chat-faq";
import { faqSchema } from "./faq";
import { galleryItemSchema } from "./gallery-item";
import { guideSchema } from "./guide";
import { memberSchema } from "./member";
import { packageFieldsSchema } from "./package";
import { siteSettingSchema } from "./site-setting";
import { unansweredQuestionSchema } from "./unanswered-question";

const nonEmptyPatch = <T extends z.ZodRawShape>(shape: T) =>
  z
    .object(shape)
    .partial()
    .refine((value) => Object.keys(value).length > 0, {
      message: "At least one field is required",
    });

export const guideUpdateSchema = nonEmptyPatch(guideSchema.shape);
export const memberUpdateSchema = nonEmptyPatch(memberSchema.shape);
export const galleryItemUpdateSchema = nonEmptyPatch(galleryItemSchema.shape);
export const faqUpdateSchema = nonEmptyPatch(faqSchema.shape);
export const chatFaqUpdateSchema = nonEmptyPatch(chatFaqSchema.shape);
export const unansweredQuestionUpdateSchema = nonEmptyPatch(
  unansweredQuestionSchema.shape,
);
export const siteSettingUpdateSchema = nonEmptyPatch(siteSettingSchema.shape);

export const packageUpdateSchema = packageFieldsSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required",
  });

import { z } from "zod";
import { nonEmptyString } from "./common";

export const siteSettingSchema = z.object({
  key: nonEmptyString,
  value: z.custom<unknown>((value) => value !== undefined, "Value is required"),
});

export type SiteSettingInput = z.infer<typeof siteSettingSchema>;

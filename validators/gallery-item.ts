import { z } from "zod";
import { nonEmptyString } from "./common";

export const galleryItemSchema = z.object({
  title: z.string().trim().default(""),
  image: nonEmptyString,
  alt: z.string().trim().default(""),
  category: z.enum(["hajj", "umrah", "general"]).default("general"),
  order: z.coerce.number().int().default(0),
  isActive: z.boolean().default(false),
});

export type GalleryItemInput = z.infer<typeof galleryItemSchema>;

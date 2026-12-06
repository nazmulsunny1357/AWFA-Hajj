import { z } from "zod";

export const objectIdSchema = z.string().regex(/^[\da-f]{24}$/i, "Invalid ID");
export const nonEmptyString = z.string().trim().min(1);
export const nonNegativeInteger = z.coerce.number().int().min(0);

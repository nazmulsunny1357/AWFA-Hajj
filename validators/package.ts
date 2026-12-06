import { z } from "zod";
import { nonEmptyString, nonNegativeInteger, objectIdSchema } from "./common";

const datesSchema = z
  .object({
    departure: z.coerce.date(),
    return: z.coerce.date(),
  })
  .refine((dates) => dates.return > dates.departure, {
    message: "Return date must be after departure date",
    path: ["return"],
  });

export const packageFieldsSchema = z.object({
  title: nonEmptyString,
  type: z.enum(["hajj", "umrah"]),
  dates: datesSchema,
  durationDays: z.coerce.number().int().min(1),
  hotelDistance: nonEmptyString,
  flightType: z.enum(["direct", "transit"]),
  inclusions: z.array(nonEmptyString).default([]),
  priceNote: nonEmptyString,
  seatsTotal: nonNegativeInteger,
  seatsLeft: nonNegativeInteger,
  guideIds: z.array(objectIdSchema).default([]),
  isActive: z.boolean().default(false),
});

export const packageSchema = packageFieldsSchema.refine(
  (pkg) => pkg.seatsLeft <= pkg.seatsTotal,
  {
    message: "Remaining seats cannot exceed total seats",
    path: ["seatsLeft"],
  },
);

export type PackageInput = z.infer<typeof packageSchema>;

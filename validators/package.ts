import { z } from "zod";
import { nonEmptyString, objectIdSchema } from "./common";

const blankToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;
const optionalText = z.preprocess(
  blankToUndefined,
  z.string().trim().optional(),
);
const optionalTier = z.preprocess(
  blankToUndefined,
  z.enum(["economy", "standard", "premium", "vip"]).optional(),
);
const optionalShiftingType = z.preprocess(
  blankToUndefined,
  z.enum(["shifting", "non_shifting"]).optional(),
);
const optionalBoolean = z.preprocess(blankToUndefined, z.boolean().optional());
const optionalNumber = z.preprocess(
  blankToUndefined,
  z.coerce.number().finite().optional(),
);
const optionalDate = z.preprocess(blankToUndefined, z.coerce.date().optional());
const optionalSeatsTotal = z.preprocess(
  blankToUndefined,
  z.coerce.number().int().min(0).optional(),
);

const legacyDatesSchema = z
  .object({
    departure: optionalDate,
    return: optionalDate,
  })
  .optional();

const hotelSchema = z
  .object({
    name: optionalText,
    distance: optionalText,
  })
  .optional();

export const packageFieldsSchema = z.object({
  title: nonEmptyString,
  type: z.enum(["umrah", "hajj"]),
  tier: optionalTier,
  departureDate: optionalDate,
  flightType: z.enum(["direct", "transit"]),
  seatsTotal: optionalSeatsTotal,
  price: optionalNumber.pipe(z.number().nonnegative().optional()),
  priceNote: optionalText,
  returnNote: optionalText,
  durationText: optionalText,
  airline: optionalText,
  flightSchedule: optionalText,
  makkahHotel: hotelSchema,
  madinahHotel: hotelSchema,
  mealIncluded: z.boolean().optional(),
  muallim: optionalText,
  luggage: optionalText,
  inclusions: z.array(nonEmptyString).default([]),
  exclusions: optionalText,
  note: optionalText,
  guideIds: z.array(objectIdSchema).default([]),
  isActive: z.boolean().default(true),
  dates: legacyDatesSchema,
  durationDays: optionalNumber.pipe(z.number().int().min(1).optional()),
  makkahDistance: optionalText,
  madinahDistance: optionalText,
  minaArafatStay: optionalText,
  shiftingType: optionalShiftingType,
  meals: optionalText,
  laundry: optionalBoolean,
  specialServices: z.array(nonEmptyString).optional(),
  hotelDistance: optionalText,
  seatsLeft: optionalNumber.pipe(z.number().int().min(0).optional()),
  order: optionalNumber.pipe(z.number().int().optional()),
});

export const packageSchema = packageFieldsSchema.refine(
  (pkg) =>
    pkg.seatsTotal === undefined ||
    pkg.seatsLeft === undefined ||
    pkg.seatsLeft <= pkg.seatsTotal,
  {
    message: "Remaining seats cannot exceed total seats",
    path: ["seatsLeft"],
  },
);

export type PackageInput = z.infer<typeof packageSchema>;

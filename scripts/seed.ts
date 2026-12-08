import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";
import { chatFaqs } from "../data/chatFaqs";
import { connectDb } from "../lib/db";
import ChatFaq from "../models/chat-faq";
import Guide from "../models/guide";
import Package from "../models/package";

loadEnvConfig(process.cwd());

const sampleDirectors = [
  "SAMPLE Director 01",
  "SAMPLE Director 02",
  "SAMPLE Director 03",
  "SAMPLE Director 04",
  "SAMPLE Director 05",
];

async function seed() {
  await connectDb();

  try {
    const directors = await Promise.all(
      sampleDirectors.map((name, order) =>
        Guide.findOneAndUpdate(
          { name },
          {
            $set: {
              name,
              role: "Director",
              bio: "Seed placeholder only. Replace with verified director details.",
              isActive: false,
              order,
            },
          },
          { new: true, upsert: true, runValidators: true },
        ),
      ),
    );

    await Package.updateOne(
      { title: "SAMPLE ONLY - Hajj Package" },
      {
        $set: {
          title: "SAMPLE ONLY - Hajj Package",
          type: "hajj",
          departureDate: new Date("2030-01-01T00:00:00.000Z"),
          dates: {
            departure: new Date("2030-01-01T00:00:00.000Z"),
            return: new Date("2030-01-15T00:00:00.000Z"),
          },
          durationDays: 15,
          hotelDistance: "SAMPLE ONLY - replace with verified distance",
          flightType: "transit",
          inclusions: [],
          priceNote: "SAMPLE ONLY - replace with verified pricing.",
          seatsTotal: 0,
          seatsLeft: 0,
          guideIds: directors.map((director) => director._id),
          isActive: false,
        },
      },
      { upsert: true, runValidators: true },
    );

    await Package.updateOne(
      { title: "SAMPLE ONLY - Umrah Package" },
      {
        $set: {
          title: "SAMPLE ONLY - Umrah Package",
          type: "umrah",
          departureDate: new Date("2030-02-01T00:00:00.000Z"),
          dates: {
            departure: new Date("2030-02-01T00:00:00.000Z"),
            return: new Date("2030-02-10T00:00:00.000Z"),
          },
          durationDays: 10,
          hotelDistance: "SAMPLE ONLY - replace with verified distance",
          flightType: "direct",
          inclusions: [],
          priceNote: "SAMPLE ONLY - replace with verified pricing.",
          seatsTotal: 0,
          seatsLeft: 0,
          guideIds: directors.map((director) => director._id),
          isActive: false,
        },
      },
      { upsert: true, runValidators: true },
    );

    for (const faq of chatFaqs) {
      await ChatFaq.findOneAndUpdate(
        { category: faq.category, question: faq.question },
        { $set: faq },
        { upsert: true, runValidators: true, new: true },
      );
    }

    console.log(
      "Created or updated sample travel records and verified chat FAQs.",
    );
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unexpected error.";
  const safeMessage = process.env.MONGODB_URI
    ? message.replaceAll(process.env.MONGODB_URI, "[redacted]")
    : message;
  console.error(`Seeding failed: ${safeMessage}`);
  process.exitCode = 1;
});

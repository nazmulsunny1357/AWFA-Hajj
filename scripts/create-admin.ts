import { loadEnvConfig } from "@next/env";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDb } from "../lib/db";
import Admin from "../models/admin";
import { adminSchema } from "../validators/admin";

loadEnvConfig(process.cwd());

async function createAdmin() {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error(
      "ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be configured.",
    );
  }

  if (password.length < 12) {
    throw new Error("ADMIN_PASSWORD must be at least 12 characters.");
  }

  await connectDb();

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const existingAdmin = await Admin.exists({ email: normalizedEmail });

    if (existingAdmin) {
      throw new Error("An admin account already exists for that email.");
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const input = adminSchema.parse({ name, email, passwordHash });

    await Admin.create(input);
    console.log("Admin account created.");
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unexpected error.";
  const safeMessage = process.env.MONGODB_URI
    ? message.replaceAll(process.env.MONGODB_URI, "[redacted]")
    : message;
  console.error(`Admin creation failed: ${safeMessage}`);
  process.exitCode = 1;
});

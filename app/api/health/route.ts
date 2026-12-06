import { ok, serverError } from "@/lib/apiResponse";
import { connectToDatabase } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDatabase();
    return ok({ status: "ok" });
  } catch {
    return serverError("Service unavailable");
  }
}

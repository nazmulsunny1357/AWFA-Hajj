import { ok, serverError } from "@/lib/apiResponse";
import { connectDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDb();
    return ok({ status: "ok" });
  } catch {
    return serverError("Service unavailable");
  }
}

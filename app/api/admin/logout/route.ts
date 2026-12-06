import { ok, serverError } from "@/lib/apiResponse";
import { ADMIN_SESSION_COOKIE } from "@/lib/adminAuth";

export const runtime = "nodejs";

export async function POST() {
  try {
    const response = ok();
    response.cookies.set(ADMIN_SESSION_COOKIE, "", {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
      expires: new Date(0),
    });
    return response;
  } catch (error) {
    console.error("Failed to log out admin", error);
    return serverError("সার্ভারে সমস্যা হয়েছে");
  }
}

import { NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, verifyAdminToken } from "@/lib/adminAuth";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isLoginPage = pathname === "/admin/login";
  const isLoginApi = pathname === "/api/admin/login";

  if (isLoginPage || isLoginApi) {
    return NextResponse.next();
  }

  try {
    const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    const admin = token ? await verifyAdminToken(token) : null;
    if (admin) {
      return NextResponse.next();
    }

    if (pathname.startsWith("/api/admin")) {
      return NextResponse.json(
        { success: false, error: "অনুমতি নেই" },
        { status: 401 },
      );
    }

    return NextResponse.redirect(new URL("/admin/login", request.url));
  } catch (error) {
    console.error("Failed to verify admin session", error);
    return NextResponse.json(
      { success: false, error: "সার্ভারে সমস্যা হয়েছে" },
      { status: 500 },
    );
  }
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};

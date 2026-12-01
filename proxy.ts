
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Login page must remain publicly accessible
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  const token = req.cookies.get("admin_token")?.value;
  const jwtSecret = process.env.JWT_SECRET;

  function redirectToLogin() {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("from", pathname);

    const response = NextResponse.redirect(url);
    response.cookies.delete("admin_token");

    return response;
  }

  if (!token || !jwtSecret) {
    return redirectToLogin();
  }

  try {
    const secret = new TextEncoder().encode(jwtSecret);
    const { payload } = await jwtVerify(token, secret);

    // Match the payload created by lib/auth.ts
    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string"
    ) {
      return redirectToLogin();
    }

    return NextResponse.next();
  } catch {
    return redirectToLogin();
  }
}

export const config = {
  matcher: ["/admin/:path*"],
};

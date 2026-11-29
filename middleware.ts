import { NextRequest, NextResponse } from "next/server";

// Routes that never require authentication
const PUBLIC_ROUTES = new Set(["/login"]);

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── Always allow: public routes + Next.js internals ──────────────────────
  if (
    PUBLIC_ROUTES.has(pathname) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/api")
  ) {
    return NextResponse.next();
  }

  // ── Check auth token cookie (set by our authStore sync below) ─────────────
  // Zustand persists to localStorage (client-only), so for the middleware we
  // rely on a lightweight cookie we write on login and clear on logout.
  const token = request.cookies.get("admin_access_token")?.value;

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    // Remember where user was going so we can redirect after login
    if (pathname !== "/") {
      loginUrl.searchParams.set("from", pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  // Token present → allow through (JWT validity is enforced by the API)
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Match all paths except Next.js internals and static assets
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

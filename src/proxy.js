import { getSessionCookie } from "better-auth/cookies"
import { NextResponse } from "next/server"

const LOGIN_PATH = "/admin/login"

// Fast first gate: no session cookie → no admin area. This only checks that a
// cookie exists; the admin layout and every admin API handler re-check the
// session, role and allowlist on the server (lib/auth-guard.js).
export function proxy(request) {
  const { pathname } = request.nextUrl
  if (pathname === LOGIN_PATH) return NextResponse.next()
  if (getSessionCookie(request)) return NextResponse.next()

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  return NextResponse.redirect(new URL(LOGIN_PATH, request.url))
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
}

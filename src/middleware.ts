import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  const isAuth = pathname.startsWith("/auth");
  const isLoggedIn = !!session;

  // =====================
  // SUDAH LOGIN
  // =====================
  if (isLoggedIn) {
    // Jika sudah login dan mengakses root ("/") atau halaman auth ("/auth/login") atau "/kmm"
    if (pathname === "/" || isAuth || pathname === "/kmm") {
      return NextResponse.redirect(new URL("/home", req.url));
    }

    const response = NextResponse.next();
    response.headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate"
    );
    response.headers.set("Pragma", "no-cache");
    response.headers.set("Expires", "0");
    return response;
  }

  // =====================
  // BELUM LOGIN
  // =====================
  if (!isLoggedIn) {
    // Jika akses halaman auth (misal /auth/login), izinkan
    if (isAuth) {
      return NextResponse.next();
    }

    // Semua halaman lain (termasuk "/", "/roam", "/home", "/account", "/kmm", dll.)
    // WAJIB langsung diarahkan ke /auth/login
    const loginUrl = new URL("/auth/login", req.url);
    const response = NextResponse.redirect(loginUrl);
    response.headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate"
    );
    response.headers.set("Pragma", "no-cache");
    response.headers.set("Expires", "0");
    return response;
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - api routes (misal /api/auth)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, manifest.json, sw.js
     * - static image/asset extensions
     */
    "/((?!api|_next/static|_next/image|favicon.ico|manifest.json|sw.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|json)$).*)",
  ],
};

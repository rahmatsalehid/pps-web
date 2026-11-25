import { NextResponse, type NextRequest } from "next/server";
import { AUTH_TOKEN_COOKIE, AUTH_USER_COOKIE } from "@/services/auth-service";
import {
  getTokenRemainingMs,
  LOGIN_EXPIRED_PATH,
  SESSION_EXPIRED_HEADER,
} from "@/services/session";

function clearSessionCookies(response: NextResponse) {
  response.cookies.delete(AUTH_TOKEN_COOKIE);
  response.cookies.delete(AUTH_USER_COOKIE);
  return response;
}

/**
 * Gerbang sesi: tanpa token yang masih berlaku, tidak ada halaman, Server
 * Action, maupun route PDF/API yang bisa diakses.
 */
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  if (pathname === "/login") {
    // Hanya GET: POST ke /login adalah loginAction yang sedang menulis cookie baru.
    return request.method === "GET" && searchParams.has("expired")
      ? clearSessionCookies(NextResponse.next())
      : NextResponse.next();
  }

  const token = request.cookies.get(AUTH_TOKEN_COOKIE)?.value;
  if (getTokenRemainingMs(token) > 0) return NextResponse.next();

  // Server Action & fetch ke route PDF/API tidak bisa mengikuti redirect HTML,
  // jadi dibalas 401 + header penanda; SessionGuard yang memindahkan halaman.
  const isServerAction = request.headers.has("next-action");
  const isDataRoute = pathname.startsWith("/api/") || pathname.endsWith("/pdf");
  const isDocument = request.headers.get("sec-fetch-dest") === "document";

  if (isServerAction || (isDataRoute && !isDocument)) {
    return clearSessionCookies(
      NextResponse.json(
        { success: false, message: "Sesi Anda telah berakhir. Silakan login kembali." },
        { status: 401, headers: { [SESSION_EXPIRED_HEADER]: "1" } },
      ),
    );
  }

  return clearSessionCookies(
    // Tanpa cookie sama sekali (mis. kunjungan pertama) tidak perlu pesan "sesi berakhir".
    NextResponse.redirect(new URL(token ? LOGIN_EXPIRED_PATH : "/login", request.url)),
  );
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|.*\\.(?:png|jpg|jpeg|svg|webp|ico|woff2?|ttf)$).*)",
  ],
};

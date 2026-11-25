import { cookies } from "next/headers";
import {
  AUTH_TOKEN_COOKIE,
  AUTH_USER_COOKIE,
  fetchMyPermissions,
} from "@/services/auth-service";
import { SESSION_EXPIRED_HEADER } from "@/services/session";

/**
 * Cek berkala dari SessionGuard. Kedaluwarsa sudah ditolak proxy.ts; di sini
 * menangkap token yang ditolak backend padahal `exp` belum lewat.
 */
export async function GET() {
  const cookieStore = await cookies();
  let status: number;
  try {
    ({ status } = await fetchMyPermissions(cookieStore.get(AUTH_TOKEN_COOKIE)?.value));
  } catch {
    // Backend tidak terjangkau bukan berarti sesi habis.
    return new Response(null, { status: 204 });
  }

  if (status === 401) {
    cookieStore.delete(AUTH_TOKEN_COOKIE);
    cookieStore.delete(AUTH_USER_COOKIE);
    return new Response(null, {
      status: 401,
      headers: { [SESSION_EXPIRED_HEADER]: "1" },
    });
  }

  return new Response(null, { status: 204 });
}

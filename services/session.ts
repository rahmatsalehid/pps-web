// Util sesi yang dipakai bersama oleh proxy, server component, dan client.
// Sengaja tanpa import server-only supaya aman dipakai di mana saja.

/** Header penanda response 401 karena sesi habis (dibaca SessionGuard). */
export const SESSION_EXPIRED_HEADER = "x-session-expired";

export const LOGIN_EXPIRED_PATH = "/login?expired=1";

/**
 * Sisa umur token JWT dalam milidetik (<= 0 berarti habis). Hanya membaca `exp`;
 * keabsahan tanda tangan tetap diputuskan backend. Token tanpa `exp` yang
 * terbaca dianggap habis.
 */
export function getTokenRemainingMs(token: string | undefined): number {
  const part = token?.split(".")[1];
  if (!part) return 0;
  try {
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };
    return typeof payload.exp === "number" ? payload.exp * 1000 - Date.now() : 0;
  } catch {
    return 0;
  }
}

import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  AUTH_TOKEN_COOKIE,
  AUTH_USER_COOKIE,
  fetchMyPermissions,
  type SessionUser,
} from "@/services/auth-service";
import { getTokenRemainingMs, LOGIN_EXPIRED_PATH } from "@/services/session";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { SessionGuard } from "@/components/auth/session-guard";

function readSessionUser(raw: string | undefined): SessionUser {
  const fallback: SessionUser = { username: "", fullName: "Pengguna", uGroupName: null };
  if (!raw) return fallback;

  try {
    const parsed = JSON.parse(raw);
    return {
      username: typeof parsed.username === "string" ? parsed.username : "",
      fullName:
        typeof parsed.fullName === "string" && parsed.fullName
          ? parsed.fullName
          : fallback.fullName,
      uGroupName: typeof parsed.uGroupName === "string" ? parsed.uGroupName : null,
    };
  } catch {
    return fallback;
  }
}

export default async function AppLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();

  const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value;
  if (!token) {
    redirect("/login");
  }
  const expiresInMs = getTokenRemainingMs(token);
  if (expiresInMs <= 0) {
    redirect(LOGIN_EXPIRED_PATH);
  }

  const user = readSessionUser(cookieStore.get(AUTH_USER_COOKIE)?.value);

  // Permission untuk menyaring menu sidebar. null = gagal diambil → jangan
  // sembunyikan apa pun (fail-open agar menu tidak hilang saat backend error).
  let permissions: string[] | null = null;
  let rejected = false;
  try {
    const me = await fetchMyPermissions(token);
    rejected = me.status === 401;
    permissions = me.data.permissions ?? [];
  } catch {
    permissions = null;
  }
  // Di luar try: redirect() bekerja dengan melempar error.
  if (rejected) {
    redirect(LOGIN_EXPIRED_PATH);
  }

  return (
    <DashboardShell user={user} permissions={permissions}>
      <SessionGuard expiresInMs={expiresInMs} />
      {children}
    </DashboardShell>
  );
}

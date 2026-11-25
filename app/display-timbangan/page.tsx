import type { Metadata } from "next";
import { cookies } from "next/headers";
import { PbbDisplayView } from "@/components/production/penerimaan-bahan-baku/pbb-display-view";
import { SessionGuard } from "@/components/auth/session-guard";
import { AUTH_TOKEN_COOKIE } from "@/services/auth-service";
import { getTokenRemainingMs } from "@/services/session";

export const metadata: Metadata = {
  title: "Display Timbangan • PPS",
};

export default async function DisplayTimbanganPage() {
  // Sesi tidak valid sudah ditolak proxy.ts sebelum sampai di sini.
  const token = (await cookies()).get(AUTH_TOKEN_COOKIE)?.value;

  return (
    <>
      <SessionGuard expiresInMs={getTokenRemainingMs(token)} />
      <PbbDisplayView />
    </>
  );
}

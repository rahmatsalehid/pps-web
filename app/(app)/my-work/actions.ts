"use server";

import { cookies } from "next/headers";
import { AUTH_TOKEN_COOKIE } from "@/services/auth-service";
import { fetchMyWorkItems, fetchMyWorkSummary } from "@/services/my-work-service";

async function getToken(): Promise<string | undefined> {
  return (await cookies()).get(AUTH_TOKEN_COOKIE)?.value;
}

function errMsg(e: unknown): string {
  return e instanceof Error ? e.message : "Terjadi kesalahan tak terduga";
}

export async function getMyWorkSummaryAction() {
  try {
    return { ok: true as const, summary: await fetchMyWorkSummary(await getToken()) };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

export async function getMyWorkItemsAction(key: string, search: string) {
  try {
    return { ok: true as const, data: await fetchMyWorkItems(await getToken(), key, search) };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

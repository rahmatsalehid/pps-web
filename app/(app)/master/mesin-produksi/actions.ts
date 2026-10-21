"use server";

import { cookies } from "next/headers";
import { AUTH_TOKEN_COOKIE } from "@/services/auth-service";
import { ApiRequestError } from "@/services/api";
import {
  disableMesin,
  fetchMesinList,
  fetchMesinMeta,
  saveMesin,
  type MesinInput,
  type MesinTypeKey,
} from "@/services/master-mesin-produksi-service";

async function getToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(AUTH_TOKEN_COOKIE)?.value;
}

function errMsg(e: unknown): string {
  if (e instanceof ApiRequestError) return e.message;
  if (e instanceof Error) return e.message;
  return "Terjadi kesalahan tak terduga";
}

export async function getMesinMetaAction() {
  try {
    return { ok: true as const, meta: await fetchMesinMeta(await getToken()) };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

export async function getMesinListAction(type: MesinTypeKey) {
  try {
    return { ok: true as const, rows: await fetchMesinList(await getToken(), type) };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

export async function saveMesinAction(
  type: MesinTypeKey,
  idMesin: number | null,
  input: MesinInput,
) {
  try {
    await saveMesin(await getToken(), type, idMesin, input);
    return { ok: true as const };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

export async function disableMesinAction(type: MesinTypeKey, idMesin: number) {
  try {
    await disableMesin(await getToken(), type, idMesin);
    return { ok: true as const };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

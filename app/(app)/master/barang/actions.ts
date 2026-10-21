"use server";

import { cookies } from "next/headers";
import { AUTH_TOKEN_COOKIE } from "@/services/auth-service";
import { ApiRequestError } from "@/services/api";
import {
  disableBarang,
  fetchBarangList,
  fetchBarangMeta,
  saveBarang,
  type BarangInput,
  type BarangTypeKey,
} from "@/services/master-barang-service";

async function getToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(AUTH_TOKEN_COOKIE)?.value;
}

function errMsg(e: unknown): string {
  if (e instanceof ApiRequestError) return e.message;
  if (e instanceof Error) return e.message;
  return "Terjadi kesalahan tak terduga";
}

export async function getBarangMetaAction() {
  try {
    return { ok: true as const, meta: await fetchBarangMeta(await getToken()) };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

export async function getBarangListAction(type: BarangTypeKey) {
  try {
    return { ok: true as const, rows: await fetchBarangList(await getToken(), type) };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

export async function saveBarangAction(
  type: BarangTypeKey,
  id: number | null,
  input: BarangInput,
) {
  try {
    await saveBarang(await getToken(), type, id, input);
    return { ok: true as const };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

export async function disableBarangAction(type: BarangTypeKey, id: number) {
  try {
    await disableBarang(await getToken(), type, id);
    return { ok: true as const };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

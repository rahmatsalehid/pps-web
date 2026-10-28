"use server";

import { cookies } from "next/headers";
import { AUTH_TOKEN_COOKIE } from "@/services/auth-service";
import { ApiRequestError } from "@/services/api";
import {
  deleteSupplier,
  fetchSupplierList,
  saveSupplier,
  type SupplierInput,
} from "@/services/master-supplier-service";

async function getToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(AUTH_TOKEN_COOKIE)?.value;
}

function errMsg(e: unknown): string {
  if (e instanceof ApiRequestError) return e.message;
  if (e instanceof Error) return e.message;
  return "Terjadi kesalahan tak terduga";
}

export async function getSupplierListAction() {
  try {
    return { ok: true as const, rows: await fetchSupplierList(await getToken()) };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

export async function saveSupplierAction(
  idSupplier: number | null,
  input: SupplierInput,
) {
  try {
    await saveSupplier(await getToken(), idSupplier, input);
    return { ok: true as const };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

export async function deleteSupplierAction(idSupplier: number) {
  try {
    await deleteSupplier(await getToken(), idSupplier);
    return { ok: true as const };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

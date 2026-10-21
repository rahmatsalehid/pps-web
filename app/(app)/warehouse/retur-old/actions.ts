"use server";

import { cookies } from "next/headers";
import { AUTH_TOKEN_COOKIE } from "@/services/auth-service";
import { ApiRequestError } from "@/services/api";
import { fetchReturMasters } from "@/services/retur-v3-service";
import {
  addReturOldOutputs,
  createReturOld,
  deleteReturOld,
  deleteReturOldOutput,
  fetchReturOldDetail,
  fetchReturOldList,
  type FetchReturOldListParams,
  type ReturOldKategori,
  type ReturOldOutputInput,
} from "@/services/retur-old-service";

async function getToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(AUTH_TOKEN_COOKIE)?.value;
}

function errMsg(e: unknown): string {
  if (e instanceof ApiRequestError) return e.message;
  if (e instanceof Error) return e.message.replace(/^Exception:\s*/, "");
  return "Terjadi kesalahan tak terduga";
}

export async function getReturOldListAction(params: FetchReturOldListParams = {}) {
  try {
    const token = await getToken();
    return { ok: true as const, ...(await fetchReturOldList(token, params)) };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

export async function getReturOldDetailAction(noRetur: string) {
  try {
    const token = await getToken();
    return { ok: true as const, ...(await fetchReturOldDetail(token, noRetur)) };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

export async function getReturOldMastersAction() {
  try {
    const token = await getToken();
    return { ok: true as const, masters: await fetchReturMasters(token) };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

export async function createReturOldAction(input: {
  tanggal: string;
  idPembeli: number;
  invoice?: string;
}) {
  try {
    const token = await getToken();
    return { ok: true as const, noRetur: await createReturOld(token, input) };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

export async function deleteReturOldAction(noRetur: string) {
  try {
    const token = await getToken();
    await deleteReturOld(token, noRetur);
    return { ok: true as const };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

export async function addReturOldOutputsAction(
  noRetur: string,
  items: ReturOldOutputInput[],
) {
  try {
    const token = await getToken();
    return { ok: true as const, labels: await addReturOldOutputs(token, noRetur, items) };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

export async function deleteReturOldOutputAction(
  noRetur: string,
  kodeKategori: ReturOldKategori,
  labelCode: string,
) {
  try {
    const token = await getToken();
    await deleteReturOldOutput(token, noRetur, kodeKategori, labelCode);
    return { ok: true as const };
  } catch (e) {
    return { ok: false as const, error: errMsg(e) };
  }
}

// My Work (`/api/my-work`): antrian pekerjaan tertunda milik user login.
import { apiFetchAuth, ApiRequestError } from "@/services/api";

export type MyWorkQueue = {
  key: string;
  label: string;
  /** null = antrian gagal dimuat. */
  count: number | null;
  error: string | null;
};

export type MyWorkSummary = { total: number; queues: MyWorkQueue[] };

/** Item retur yang diganti (hanya antrian Retur Diganti). */
export type MyWorkReturItem = {
  nama: string;
  kategori: string;
  pcs: number;
  pickupPcs: number;
  sisaPcs: number;
  remark: string;
};

export type MyWorkItem = {
  id: string;
  no: string;
  title: string;
  subtitle: string | null;
  date: string | null;
  /** Kunci modul tujuan. */
  module: string;
  meta: { label: string; value: string }[];
  items?: MyWorkReturItem[];
};

export type MyWorkItems = { key: string; total: number; items: MyWorkItem[] };

async function getData<T>(path: string, token: string | undefined): Promise<T> {
  if (!token) throw new ApiRequestError("Tidak terautentikasi");
  const res = await apiFetchAuth<{
    success?: boolean;
    message?: string;
    data?: T;
  }>(path, token);
  if (res.status >= 400 || !res.data.data) {
    throw new ApiRequestError(res.data.message || "Gagal memuat My Work");
  }
  return res.data.data;
}

export function fetchMyWorkSummary(token: string | undefined) {
  return getData<MyWorkSummary>("/my-work", token);
}

export function fetchMyWorkItems(
  token: string | undefined,
  key: string,
  search: string,
) {
  const q = search.trim();
  return getData<MyWorkItems>(
    `/my-work/${encodeURIComponent(key)}${q ? `?search=${encodeURIComponent(q)}` : ""}`,
    token,
  );
}

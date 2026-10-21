import { apiFetchAuth, ApiRequestError } from "@/services/api";

/**
 * Retur versi lama (BJRetur_h): hanya header + label output baru yang
 * langsung masuk ke BJReturBarangJadi_d / BJReturFurnitureWIP_d /
 * BJReturBarangDagang_d. Endpoint backend: `/api/production/return`.
 */

export type ReturOldKategori = "barangjadi" | "furniturewip" | "barangdagang";

export type ReturOldHeader = {
  noRetur: string;
  invoice: string | null;
  tanggal: string | null;
  idPembeli: number | null;
  namaPembeli: string | null;
  noBJSortir: string | null;
  isLocked: boolean;
};

export type ReturOldOutput = {
  labelCode: string;
  kodeKategori: ReturOldKategori;
  kategori: string;
  namaJenis: string | null;
  dateCreate: string | null;
  qty: number;
  uom: string;
  hasBeenPrinted: number;
};

export type ReturOldOutputInput = {
  kodeKategori: ReturOldKategori;
  idJenis: number;
  qty: number;
  jumlahLabel: number;
};

export type FetchReturOldListParams = {
  page?: number;
  pageSize?: number;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
};

export type FetchReturOldListResult = {
  items: ReturOldHeader[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

function requireToken(token: string | undefined): string {
  if (!token) throw new ApiRequestError("Tidak terautentikasi");
  return token;
}

function asStr(v: unknown): string {
  return v == null ? "" : String(v);
}

function asStrOrNull(v: unknown): string | null {
  const s = asStr(v).trim();
  return s === "" ? null : s;
}

function asNum(v: unknown, fallback = 0): number {
  if (v == null || v === "") return fallback;
  const n = typeof v === "number" ? v : parseFloat(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : fallback;
}

function asIntOrNull(v: unknown): number | null {
  if (v == null || v === "") return null;
  const n = typeof v === "number" ? v : parseInt(String(v), 10);
  return Number.isFinite(n) ? Math.trunc(n) : null;
}

function asBool(v: unknown): boolean {
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return v !== 0;
  const s = asStr(v).toLowerCase();
  return s === "true" || s === "1";
}

function errMsg(
  data: { message?: string } | null,
  fallback: string,
): string {
  return data?.message?.trim() || fallback;
}

function expectOk(
  status: number,
  data: { success?: boolean; message?: string } | null,
  fallback: string,
): void {
  if ((status === 200 || status === 201) && (!data || data.success !== false)) return;
  throw new ApiRequestError(errMsg(data, fallback));
}

function parseHeader(raw: Record<string, unknown>): ReturOldHeader {
  return {
    noRetur: asStr(raw["NoRetur"]),
    invoice: asStrOrNull(raw["Invoice"]),
    tanggal: asStrOrNull(raw["Tanggal"]),
    idPembeli: asIntOrNull(raw["IdPembeli"]),
    namaPembeli: asStrOrNull(raw["NamaPembeli"]),
    noBJSortir: asStrOrNull(raw["NoBJSortir"]),
    isLocked: asBool(raw["IsLocked"]),
  };
}

function parseOutput(raw: Record<string, unknown>): ReturOldOutput {
  return {
    labelCode: asStr(raw["LabelCode"] ?? raw["noOutput"]),
    kodeKategori: asStr(raw["KodeKategori"]).toLowerCase() as ReturOldKategori,
    kategori: asStr(raw["Kategori"]),
    namaJenis: asStrOrNull(raw["NamaJenis"]),
    dateCreate: asStrOrNull(raw["DateCreate"]),
    qty: asNum(raw["Qty"]),
    uom: asStr(raw["Uom"]) || "pcs",
    hasBeenPrinted: asNum(raw["HasBeenPrinted"]),
  };
}

export async function fetchReturOldList(
  token: string | undefined,
  params: FetchReturOldListParams = {},
): Promise<FetchReturOldListResult> {
  const t = requireToken(token);
  const page = Math.max(params.page ?? 1, 1);
  const pageSize = Math.min(Math.max(params.pageSize ?? 20, 1), 100);
  const qs = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  const search = (params.search ?? "").trim();
  if (search) qs.set("search", search);
  if (params.dateFrom) qs.set("dateFrom", params.dateFrom);
  if (params.dateTo) qs.set("dateTo", params.dateTo);

  const res = await apiFetchAuth<{
    success?: boolean;
    message?: string;
    data?: Record<string, unknown>[];
    totalData?: number;
    meta?: { page?: number; pageSize?: number; totalPages?: number };
  }>(`/production/return?${qs.toString()}`, t);
  expectOk(res.status, res.data, "Gagal memuat data retur");
  const rows = Array.isArray(res.data.data) ? res.data.data : [];
  return {
    items: rows.map(parseHeader),
    total: asNum(res.data.totalData),
    page: asNum(res.data.meta?.page, page),
    pageSize: asNum(res.data.meta?.pageSize, pageSize),
    totalPages: Math.max(asNum(res.data.meta?.totalPages, 1), 1),
  };
}

export async function fetchReturOldDetail(
  token: string | undefined,
  noRetur: string,
): Promise<{ header: ReturOldHeader; outputs: ReturOldOutput[] }> {
  const t = requireToken(token);
  const enc = encodeURIComponent(noRetur);
  const [headRes, outRes] = await Promise.all([
    apiFetchAuth<{ success?: boolean; message?: string; data?: Record<string, unknown> }>(
      `/production/return/${enc}`,
      t,
    ),
    apiFetchAuth<{ success?: boolean; message?: string; data?: Record<string, unknown>[] }>(
      `/production/return/${enc}/outputs`,
      t,
    ),
  ]);
  expectOk(headRes.status, headRes.data, "Gagal memuat detail retur");
  expectOk(outRes.status, outRes.data, "Gagal memuat label retur");
  const outputs = (Array.isArray(outRes.data.data) ? outRes.data.data : []).map(parseOutput);
  return { header: parseHeader(headRes.data.data ?? {}), outputs };
}

export async function createReturOld(
  token: string | undefined,
  input: { tanggal: string; idPembeli: number; invoice?: string },
): Promise<string> {
  const t = requireToken(token);
  const res = await apiFetchAuth<{
    success?: boolean;
    message?: string;
    data?: Record<string, unknown> | null;
  }>("/production/return", t, {
    method: "POST",
    body: JSON.stringify({
      tanggal: input.tanggal,
      idPembeli: input.idPembeli,
      invoice: input.invoice?.trim() || undefined,
      idWarehouse: 4,
    }),
  });
  expectOk(res.status, res.data, "Gagal membuat retur");
  const no = asStr(res.data.data?.["NoRetur"]);
  if (!no) throw new ApiRequestError("Respons server tidak valid");
  return no;
}

export async function deleteReturOld(
  token: string | undefined,
  noRetur: string,
): Promise<void> {
  const t = requireToken(token);
  const res = await apiFetchAuth<{ success?: boolean; message?: string }>(
    `/production/return/${encodeURIComponent(noRetur)}`,
    t,
    { method: "DELETE" },
  );
  expectOk(res.status, res.data, "Gagal menghapus retur");
}

export async function addReturOldOutputs(
  token: string | undefined,
  noRetur: string,
  items: ReturOldOutputInput[],
): Promise<string[]> {
  const t = requireToken(token);
  const res = await apiFetchAuth<{
    success?: boolean;
    message?: string;
    data?: { created?: { labelCode?: string }[] };
  }>(`/production/return/${encodeURIComponent(noRetur)}/outputs`, t, {
    method: "POST",
    body: JSON.stringify({ items }),
  });
  expectOk(res.status, res.data, "Gagal membuat label");
  return (res.data.data?.created ?? []).map((c) => asStr(c.labelCode));
}

export async function deleteReturOldOutput(
  token: string | undefined,
  noRetur: string,
  kodeKategori: ReturOldKategori,
  labelCode: string,
): Promise<void> {
  const t = requireToken(token);
  const res = await apiFetchAuth<{ success?: boolean; message?: string }>(
    `/production/return/${encodeURIComponent(noRetur)}/outputs/${kodeKategori}/${encodeURIComponent(labelCode)}`,
    t,
    { method: "DELETE" },
  );
  expectOk(res.status, res.data, "Gagal menghapus label");
}

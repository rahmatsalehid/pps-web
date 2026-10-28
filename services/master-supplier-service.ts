import { apiFetchAuth, ApiRequestError } from "@/services/api";

/**
 * Master Supplier — port FrmMstSupplier.vb.
 * Endpoint backend: `/api/mst-supplier`.
 */

export type SupplierRow = {
  idSupplier: number;
  namaSupplier: string;
  initial: string;
  noTlp: string;
  enable: boolean;
};

export type SupplierInput = {
  namaSupplier: string;
  initial: string;
  noTlp: string;
  enable: boolean;
};

function requireToken(token: string | undefined): string {
  if (!token) throw new ApiRequestError("Tidak terautentikasi");
  return token;
}

function expectOk(
  status: number,
  data: { success?: boolean; message?: string } | null,
  fallback: string,
): void {
  if ((status === 200 || status === 201) && (!data || data.success !== false)) return;
  throw new ApiRequestError(data?.message?.trim() || fallback);
}

function parseRow(raw: Record<string, unknown>): SupplierRow {
  return {
    idSupplier: Number(raw["IdSupplier"]),
    namaSupplier: String(raw["NmSupplier"] ?? ""),
    initial: String(raw["Initial"] ?? ""),
    noTlp: String(raw["NoTlp"] ?? ""),
    enable: raw["Enable"] === true || raw["Enable"] === 1,
  };
}

export async function fetchSupplierList(
  token: string | undefined,
): Promise<SupplierRow[]> {
  const t = requireToken(token);
  const res = await apiFetchAuth<{
    success?: boolean;
    message?: string;
    data?: Record<string, unknown>[];
  }>("/mst-supplier", t);
  expectOk(res.status, res.data, "Gagal memuat data supplier");
  return (Array.isArray(res.data.data) ? res.data.data : []).map(parseRow);
}

export async function saveSupplier(
  token: string | undefined,
  idSupplier: number | null,
  input: SupplierInput,
): Promise<void> {
  const t = requireToken(token);
  const res = await apiFetchAuth<{ success?: boolean; message?: string }>(
    idSupplier == null ? "/mst-supplier" : `/mst-supplier/${idSupplier}`,
    t,
    { method: idSupplier == null ? "POST" : "PUT", body: JSON.stringify(input) },
  );
  expectOk(res.status, res.data, "Gagal menyimpan data supplier");
}

export async function deleteSupplier(
  token: string | undefined,
  idSupplier: number,
): Promise<void> {
  const t = requireToken(token);
  const res = await apiFetchAuth<{ success?: boolean; message?: string }>(
    `/mst-supplier/${idSupplier}`,
    t,
    { method: "DELETE" },
  );
  expectOk(res.status, res.data, "Gagal menghapus supplier");
}

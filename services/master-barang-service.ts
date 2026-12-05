import { apiFetchAuth, ApiRequestError } from "@/services/api";

/**
 * Master Barang — gabungan FrmMstBahanBaku, FrmMstBarangJadi,
 * FrmMstBarangDagang, FrmMstBonggolan, FrmMstBroker, FrmMstCabinetWIP,
 * FrmMstCabinetMaterial, FrmMstCrusher, FrmMstGilingan, FrmMstMixer dan
 * FrmMstWashing. Endpoint backend: `/api/mst-barang`. Daftar field tiap jenis
 * datang dari backend (`/meta`) sehingga form dirender dinamis.
 */

export type BarangTypeKey =
  | "bahan-baku"
  | "barang-jadi"
  | "barang-dagang"
  | "bonggolan"
  | "broker"
  | "cabinet-wip"
  | "cabinet-material"
  | "crusher"
  | "gilingan"
  | "mixer"
  | "washing";

export type BarangFieldKind = "text" | "int" | "decimal" | "bool" | "select";

export type BarangOptionSource = "uom" | "form" | "bjtype" | "subbarang" | "warna";

export type BarangFieldInfo = {
  key: string;
  label: string;
  kind: BarangFieldKind;
  source?: BarangOptionSource;
  dependsOn?: string;
  required: boolean;
  maxLength?: number;
  list: boolean;
  default?: boolean;
};

export type BarangTypeInfo = {
  key: BarangTypeKey;
  label: string;
  nameLabel: string;
  fields: BarangFieldInfo[];
};

export type BarangTypeSummary = { key: BarangTypeKey; total: number; aktif: number };

export type BarangOption = { id: number; label: string; parentId?: number };

export type BarangMeta = {
  types: BarangTypeInfo[];
  summary: BarangTypeSummary[];
  options: Record<BarangOptionSource, BarangOption[]>;
};

/** Baris list: id/nama/enable tetap, sisanya field dinamis (`<key>` dan `<key>Label` untuk select). */
export type BarangRow = {
  id: number;
  nama: string;
  enable: boolean;
  [field: string]: string | number | boolean | null;
};

export type BarangInput = {
  nama: string;
  enable: boolean;
  [field: string]: string | number | boolean | null;
};

const EMPTY_OPTIONS: BarangMeta["options"] = {
  uom: [],
  form: [],
  bjtype: [],
  subbarang: [],
  warna: [],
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

function parseRow(raw: Record<string, unknown>): BarangRow {
  const row: BarangRow = {
    id: Number(raw["id"]),
    nama: String(raw["nama"] ?? "").trim(),
    enable: raw["enable"] === true || raw["enable"] === 1,
  };
  for (const [k, v] of Object.entries(raw)) {
    if (k in row) continue;
    row[k] =
      v == null || typeof v === "number" || typeof v === "boolean"
        ? (v as number | boolean | null)
        : String(v).trim();
  }
  return row;
}

export async function fetchBarangMeta(token: string | undefined): Promise<BarangMeta> {
  const t = requireToken(token);
  const res = await apiFetchAuth<{
    success?: boolean;
    message?: string;
    data?: Partial<BarangMeta>;
  }>("/mst-barang/meta", t);
  expectOk(res.status, res.data, "Gagal memuat master barang");
  const d = res.data.data;
  return {
    types: d?.types ?? [],
    summary: d?.summary ?? [],
    options: { ...EMPTY_OPTIONS, ...(d?.options ?? {}) },
  };
}

export async function fetchBarangList(
  token: string | undefined,
  type: BarangTypeKey,
): Promise<BarangRow[]> {
  const t = requireToken(token);
  const res = await apiFetchAuth<{
    success?: boolean;
    message?: string;
    data?: Record<string, unknown>[];
  }>(`/mst-barang/${encodeURIComponent(type)}`, t);
  expectOk(res.status, res.data, "Gagal memuat data master");
  return (Array.isArray(res.data.data) ? res.data.data : []).map(parseRow);
}

export async function saveBarang(
  token: string | undefined,
  type: BarangTypeKey,
  id: number | null,
  input: BarangInput,
): Promise<void> {
  const t = requireToken(token);
  const base = `/mst-barang/${encodeURIComponent(type)}`;
  const res = await apiFetchAuth<{ success?: boolean; message?: string }>(
    id == null ? base : `${base}/${id}`,
    t,
    { method: id == null ? "POST" : "PUT", body: JSON.stringify(input) },
  );
  expectOk(res.status, res.data, "Gagal menyimpan data");
}

export async function disableBarang(
  token: string | undefined,
  type: BarangTypeKey,
  id: number,
): Promise<void> {
  const t = requireToken(token);
  const res = await apiFetchAuth<{ success?: boolean; message?: string }>(
    `/mst-barang/${encodeURIComponent(type)}/${id}`,
    t,
    { method: "DELETE" },
  );
  expectOk(res.status, res.data, "Gagal menonaktifkan data");
}

export type DiscontinuedItem = { type: string; nama: string };

export async function fetchDiscontinuedItems(
  token: string | undefined,
): Promise<DiscontinuedItem[]> {
  const t = requireToken(token);
  const res = await apiFetchAuth<{
    success?: boolean;
    message?: string;
    data?: DiscontinuedItem[];
  }>("/mst-barang/discontinue", t);
  expectOk(res.status, res.data, "Gagal memuat barang discontinue");
  return res.data.data ?? [];
}

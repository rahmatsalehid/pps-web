import { apiFetchAuth, ApiRequestError } from "@/services/api";

/**
 * Master Mesin Produksi — gabungan FrmMstMesin<Jenis>.vb (Broker, Crusher,
 * Gilingan, Hot Stamping, Inject, Mixer, Packing, Pasang Kunci, Spanner,
 * Washing). Endpoint backend: `/api/mst-mesin-produksi`.
 */

export type MesinTypeKey =
  | "broker"
  | "crusher"
  | "gilingan"
  | "hot-stamping"
  | "inject"
  | "mixer"
  | "packing"
  | "pasang-kunci"
  | "spanner"
  | "washing";

export type MesinExtraField = "shortWeightPS" | "klemLebar" | "klemTinggi";

export type MesinTypeInfo = {
  key: MesinTypeKey;
  label: string;
  extraFields: MesinExtraField[];
};

export type MesinTypeSummary = {
  key: MesinTypeKey;
  total: number;
  aktif: number;
};

export type UomOption = { idUOM: number; namaUOM: string };

export type MesinMeta = {
  types: MesinTypeInfo[];
  summary: MesinTypeSummary[];
  uom: UomOption[];
};

export type MesinRow = {
  idMesin: number;
  namaMesin: string;
  kapasitas: number | null;
  idUOM: number | null;
  namaUOM: string;
  shortWeightPS: number | null;
  klemLebar: number | null;
  klemTinggi: number | null;
  enable: boolean;
};

export type MesinInput = {
  namaMesin: string;
  kapasitas: string;
  idUOM: number;
  shortWeightPS?: string;
  klemLebar?: string;
  klemTinggi?: string;
  enable: boolean;
};

function requireToken(token: string | undefined): string {
  if (!token) throw new ApiRequestError("Tidak terautentikasi");
  return token;
}

function asNumOrNull(v: unknown): number | null {
  if (v == null || v === "") return null;
  const n = typeof v === "number" ? v : parseFloat(String(v));
  return Number.isFinite(n) ? n : null;
}

function expectOk(
  status: number,
  data: { success?: boolean; message?: string } | null,
  fallback: string,
): void {
  if ((status === 200 || status === 201) && (!data || data.success !== false)) return;
  throw new ApiRequestError(data?.message?.trim() || fallback);
}

function parseRow(raw: Record<string, unknown>): MesinRow {
  return {
    idMesin: Number(raw["idMesin"]),
    namaMesin: String(raw["namaMesin"] ?? ""),
    kapasitas: asNumOrNull(raw["kapasitas"]),
    idUOM: asNumOrNull(raw["idUOM"]),
    namaUOM: String(raw["namaUOM"] ?? ""),
    shortWeightPS: asNumOrNull(raw["shortWeightPS"]),
    klemLebar: asNumOrNull(raw["klemLebar"]),
    klemTinggi: asNumOrNull(raw["klemTinggi"]),
    enable: raw["enable"] === true || raw["enable"] === 1,
  };
}

export async function fetchMesinMeta(token: string | undefined): Promise<MesinMeta> {
  const t = requireToken(token);
  const res = await apiFetchAuth<{
    success?: boolean;
    message?: string;
    data?: MesinMeta;
  }>("/mst-mesin-produksi/meta", t);
  expectOk(res.status, res.data, "Gagal memuat master mesin produksi");
  const d = res.data.data;
  return {
    types: d?.types ?? [],
    summary: d?.summary ?? [],
    uom: d?.uom ?? [],
  };
}

export async function fetchMesinList(
  token: string | undefined,
  type: MesinTypeKey,
): Promise<MesinRow[]> {
  const t = requireToken(token);
  const res = await apiFetchAuth<{
    success?: boolean;
    message?: string;
    data?: Record<string, unknown>[];
  }>(`/mst-mesin-produksi/${encodeURIComponent(type)}`, t);
  expectOk(res.status, res.data, "Gagal memuat data mesin");
  return (Array.isArray(res.data.data) ? res.data.data : []).map(parseRow);
}

export async function saveMesin(
  token: string | undefined,
  type: MesinTypeKey,
  idMesin: number | null,
  input: MesinInput,
): Promise<void> {
  const t = requireToken(token);
  const base = `/mst-mesin-produksi/${encodeURIComponent(type)}`;
  const res = await apiFetchAuth<{ success?: boolean; message?: string }>(
    idMesin == null ? base : `${base}/${idMesin}`,
    t,
    { method: idMesin == null ? "POST" : "PUT", body: JSON.stringify(input) },
  );
  expectOk(res.status, res.data, "Gagal menyimpan data mesin");
}

export async function disableMesin(
  token: string | undefined,
  type: MesinTypeKey,
  idMesin: number,
): Promise<void> {
  const t = requireToken(token);
  const res = await apiFetchAuth<{ success?: boolean; message?: string }>(
    `/mst-mesin-produksi/${encodeURIComponent(type)}/${idMesin}`,
    t,
    { method: "DELETE" },
  );
  expectOk(res.status, res.data, "Gagal menonaktifkan mesin");
}

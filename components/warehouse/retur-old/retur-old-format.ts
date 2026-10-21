import type { ReturOldKategori } from "@/services/retur-old-service";

export const KATEGORI_META: Record<
  ReturOldKategori,
  { label: string; short: string; color: string; table: string }
> = {
  barangjadi: {
    label: "Barang Jadi",
    short: "BJ",
    color: "#1E6FD9",
    table: "BJReturBarangJadi_d",
  },
  furniturewip: {
    label: "Furniture WIP",
    short: "FWIP",
    color: "#7B3FC4",
    table: "BJReturFurnitureWIP_d",
  },
  barangdagang: {
    label: "Barang Dagang",
    short: "BD",
    color: "#0F8A6E",
    table: "BJReturBarangDagang_d",
  },
};

export const KATEGORI_ORDER: ReturOldKategori[] = [
  "barangjadi",
  "furniturewip",
  "barangdagang",
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** "2026-10-09T00:00:00.000Z" / "2026-10-09" → "09 Okt 2026" (tanpa geser zona waktu). */
export function fmtDate(v: string | null): string {
  if (!v) return "-";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v);
  if (!m) return v;
  return `${m[3]} ${MONTHS[Number(m[2]) - 1] ?? m[2]} ${m[1]}`;
}

export function fmtQty(n: number): string {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 3 }).format(n);
}

export function todayIso(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

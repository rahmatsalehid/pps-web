"use client";

import type { SoLaporanVersi } from "@/services/stock-opname-v2-service";
import { X } from "@/components/dashboard/icons";

const BORDER = "#E2E6EA";

const OPTIONS: { versi: SoLaporanVersi; title: string; desc: string }[] = [
  {
    versi: "stock",
    title: "Versi Stock",
    desc: "Label ditampilkan per label.",
  },
  {
    versi: "accounting",
    title: "Versi Accounting",
    desc: "Label dirangkum per Jenis.",
  },
];

export function SoLaporanVersiDialog({
  onSelect,
  onCancel,
}: {
  onSelect: (versi: SoLaporanVersi) => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-[420px] overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div
          className="flex items-center gap-3 px-5 py-4"
          style={{ backgroundColor: "#F8F9FB", borderBottom: `1px solid ${BORDER}` }}
        >
          <p className="min-w-0 flex-1 text-[15px] font-extrabold tracking-tight text-[#1A1D23]">
            Cetak Laporan
          </p>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md p-1 text-[#8A94A6] hover:bg-gray-100"
            aria-label="Tutup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-2 px-5 py-4">
          <p className="text-[13px] text-[#374151]">Pilih versi laporan:</p>
          {OPTIONS.map((o) => (
            <button
              key={o.versi}
              type="button"
              onClick={() => onSelect(o.versi)}
              className="block w-full rounded-xl px-4 py-3 text-left hover:bg-gray-50"
              style={{ border: `1px solid ${BORDER}` }}
            >
              <span className="block text-[13px] font-extrabold text-[#1A1D23]">
                {o.title}
              </span>
              <span className="mt-0.5 block text-[12px] text-[#6B7280]">
                {o.desc}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

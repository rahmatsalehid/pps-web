"use client";

import { useEffect, useState } from "react";
import {
  addReturOldOutputsAction,
  getReturOldMastersAction,
} from "@/app/(app)/warehouse/retur-old/actions";
import type { ReturOldKategori, ReturOldOutputInput } from "@/services/retur-old-service";
import type { JenisOption, ReturMasters } from "@/services/retur-v3-service";
import { Loader2Icon, PlusIcon, TrashIcon, X } from "@/components/dashboard/icons";
import { SearchSelect } from "@/components/warehouse/retur-v3/retur-v3-create-dialog";
import { KATEGORI_META, KATEGORI_ORDER, fmtQty } from "./retur-old-format";

const PRIMARY = "#1E6FD9";
const BORDER = "#E2E6EA";
const MAX_LABEL = 50;

type Staged = ReturOldOutputInput & { namaJenis: string; key: number };

function optionsOf(masters: ReturMasters, k: ReturOldKategori): JenisOption[] {
  if (k === "barangjadi") return masters.barangJadi;
  if (k === "furniturewip") return masters.furnitureWip;
  return masters.barangDagang;
}

export function ReturOldOutputDialog({
  noRetur,
  onClose,
  onSaved,
}: {
  noRetur: string;
  onClose: () => void;
  /** Dipanggil setelah label dibuat; `labels` = kode label baru. */
  onSaved: (labels: string[]) => void;
}) {
  const [masters, setMasters] = useState<ReturMasters | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [kategori, setKategori] = useState<ReturOldKategori>("barangjadi");
  const [idJenis, setIdJenis] = useState<number | null>(null);
  const [qty, setQty] = useState("");
  const [jumlahLabel, setJumlahLabel] = useState("1");
  const [staged, setStaged] = useState<Staged[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await getReturOldMastersAction();
      if (cancelled) return;
      if (res.ok) setMasters(res.masters);
      else setLoadError(res.error);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const meta = KATEGORI_META[kategori];
  const options = masters ? optionsOf(masters, kategori) : [];
  const totalLabel = staged.reduce((s, r) => s + r.jumlahLabel, 0);

  function stage() {
    const q = parseFloat(qty.replace(",", "."));
    const n = parseInt(jumlahLabel, 10);
    if (!idJenis) return setError(`Pilih jenis ${meta.label.toLowerCase()}`);
    if (!Number.isFinite(q) || q <= 0) return setError("Qty harus lebih dari 0");
    if (kategori !== "barangdagang" && !Number.isInteger(q)) {
      return setError("Qty harus bilangan bulat");
    }
    if (!Number.isInteger(n) || n < 1 || n > MAX_LABEL) {
      return setError(`Jumlah label harus 1–${MAX_LABEL}`);
    }
    const nama = options.find((o) => o.id === idJenis)?.nama ?? `Jenis #${idJenis}`;
    setStaged((prev) => [
      ...prev,
      { kodeKategori: kategori, idJenis, qty: q, jumlahLabel: n, namaJenis: nama, key: Date.now() + prev.length },
    ]);
    setIdJenis(null);
    setQty("");
    setJumlahLabel("1");
    setError(null);
  }

  async function save() {
    if (saving || staged.length === 0) return;
    setSaving(true);
    setError(null);
    const res = await addReturOldOutputsAction(
      noRetur,
      staged.map(({ kodeKategori, idJenis: id, qty: q, jumlahLabel: n }) => ({
        kodeKategori,
        idJenis: id,
        qty: q,
        jumlahLabel: n,
      })),
    );
    setSaving(false);
    if (res.ok) onSaved(res.labels);
    else setError(res.error);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="flex max-h-[92vh] w-full max-w-[520px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between px-5 pb-2 pt-5">
          <div>
            <p className="text-[17px] font-extrabold text-[#1A1D23]">Tambah Label Output</p>
            <p className="text-[11.5px] text-gray-500">
              Label baru langsung masuk ke retur <b>{noRetur}</b>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-gray-400 hover:bg-gray-100"
            aria-label="Tutup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5 pt-3">
          <div className="grid grid-cols-3 gap-2">
            {KATEGORI_ORDER.map((k) => {
              const m = KATEGORI_META[k];
              const active = kategori === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setKategori(k);
                    setIdJenis(null);
                    setError(null);
                  }}
                  className="rounded-xl px-2 py-2.5 text-[12.5px] font-bold transition"
                  style={{
                    backgroundColor: active ? `${m.color}1A` : "#fff",
                    border: `1.5px solid ${active ? m.color : "#D1D5DB"}`,
                    color: active ? m.color : "#4B5563",
                  }}
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          {loadError ? (
            <p className="text-xs text-red-600">{loadError}</p>
          ) : !masters ? (
            <div className="flex h-11 items-center gap-2 text-sm text-gray-400">
              <Loader2Icon className="h-4 w-4 animate-spin" /> Memuat master…
            </div>
          ) : (
            <>
              <div>
                <span className="mb-1 block text-xs font-medium text-gray-600">
                  Jenis {meta.label}
                </span>
                <SearchSelect
                  placeholder={`Pilih jenis ${meta.label.toLowerCase()}`}
                  searchHint="Cari nama..."
                  value={idJenis}
                  options={options}
                  onChange={setIdJenis}
                />
              </div>
              <div className="flex items-end gap-3">
                <label className="block flex-1">
                  <span className="mb-1 block text-xs font-medium text-gray-600">
                    Qty per label {kategori === "barangdagang" ? "" : "(pcs)"}
                  </span>
                  <input
                    inputMode="decimal"
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                    className="h-11 w-full rounded-xl border px-3 text-sm outline-none focus:ring-2 focus:ring-blue-100"
                    style={{ borderColor: BORDER }}
                  />
                </label>
                <label className="block w-[120px]">
                  <span className="mb-1 block text-xs font-medium text-gray-600">
                    Jumlah label
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={MAX_LABEL}
                    value={jumlahLabel}
                    onChange={(e) => setJumlahLabel(e.target.value)}
                    className="h-11 w-full rounded-xl border px-3 text-sm outline-none focus:ring-2 focus:ring-blue-100"
                    style={{ borderColor: BORDER }}
                  />
                </label>
                <button
                  type="button"
                  onClick={stage}
                  className="inline-flex h-11 items-center gap-1 rounded-xl border px-3 text-sm font-bold"
                  style={{ borderColor: PRIMARY, color: PRIMARY }}
                >
                  <PlusIcon className="h-4 w-4" /> Tambah
                </button>
              </div>
            </>
          )}

          {staged.length > 0 && (
            <div className="overflow-hidden rounded-xl border" style={{ borderColor: BORDER }}>
              {staged.map((r) => {
                const m = KATEGORI_META[r.kodeKategori];
                return (
                  <div
                    key={r.key}
                    className="flex items-center gap-2 border-b px-3 py-2 last:border-b-0"
                    style={{ borderColor: BORDER }}
                  >
                    <span
                      className="shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold"
                      style={{ backgroundColor: `${m.color}1A`, color: m.color }}
                    >
                      {m.short}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-[#1A1D23]">
                      {r.namaJenis}
                    </span>
                    <span className="shrink-0 text-xs text-gray-600">
                      {r.jumlahLabel} × {fmtQty(r.qty)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setStaged((p) => p.filter((x) => x.key !== r.key))}
                      className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Hapus dari daftar"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {error && (
            <p className="text-xs text-red-600" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="border-t p-4" style={{ borderColor: BORDER }}>
          <button
            type="button"
            onClick={() => void save()}
            disabled={saving || staged.length === 0}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white disabled:opacity-50"
            style={{ backgroundColor: PRIMARY }}
          >
            {saving && <Loader2Icon className="h-4 w-4 animate-spin" />}
            Buat {totalLabel} Label
          </button>
        </div>
      </div>
    </div>
  );
}

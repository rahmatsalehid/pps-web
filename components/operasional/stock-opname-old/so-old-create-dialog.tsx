"use client";

import { useEffect, useMemo, useState } from "react";
import {
  createSoAscendAction,
  getSoAscendOptionsAction,
} from "@/app/(app)/operasional/stock-opname-old/actions";
import type { SoAscendOptions } from "@/services/stock-opname-service";
import { Loader2Icon, X } from "@/components/dashboard/icons";

const BORDER = "#E2E6EA";
const BLUE = "#0D47A1";

function todayIso(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/**
 * Buat header Stock Opname Ascend (BtnBaru + ChkAscend di FrmStockOpname.vb):
 * pilih tanggal, warehouse, dan kategori/famili; item & stok Ascend dihitung otomatis.
 */
export function SoOldCreateDialog({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (noSO: string) => void;
}) {
  const [options, setOptions] = useState<SoAscendOptions | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [tanggal, setTanggal] = useState(todayIso);
  const [allWh, setAllWh] = useState(false);
  const [whIds, setWhIds] = useState<Set<number>>(new Set());
  const [famIds, setFamIds] = useState<Set<number>>(new Set());
  const [openCats, setOpenCats] = useState<Set<number>>(new Set());
  const [famSearch, setFamSearch] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await getSoAscendOptionsAction();
      if (cancelled) return;
      if (res.ok) setOptions(res.options);
      else setLoadError(res.error);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const q = famSearch.trim().toLowerCase();
  const visibleCats = useMemo(() => {
    if (!options) return [];
    return options.categories
      .map((c) => ({
        ...c,
        families: q
          ? c.families.filter((f) => f.name.toLowerCase().includes(q))
          : c.families,
      }))
      .filter((c) => c.families.length > 0);
  }, [options, q]);

  function toggle<T>(set: Set<T>, v: T): Set<T> {
    const next = new Set(set);
    if (next.has(v)) next.delete(v);
    else next.add(v);
    return next;
  }

  function toggleCategory(famIdsOfCat: number[]) {
    const allOn = famIdsOfCat.every((id) => famIds.has(id));
    setFamIds((prev) => {
      const next = new Set(prev);
      for (const id of famIdsOfCat) {
        if (allOn) next.delete(id);
        else next.add(id);
      }
      return next;
    });
  }

  async function submit() {
    if (saving || !options) return;
    if (!tanggal) return setError("Tanggal SO wajib diisi");
    if (!allWh && whIds.size === 0) return setError("Pilih minimal satu warehouse");
    if (famIds.size === 0) return setError("Pilih minimal satu Family");

    const selections = options.categories
      .map((c) => ({
        categoryId: c.id,
        familyIds: c.families.filter((f) => famIds.has(f.id)).map((f) => f.id),
      }))
      .filter((s) => s.familyIds.length > 0);

    setSaving(true);
    setError(null);
    const res = await createSoAscendAction({
      tanggal,
      allWarehouses: allWh,
      warehouseIds: allWh ? [] : [...whIds],
      selections,
    });
    setSaving(false);
    if (res.ok) onCreated(res.noSO);
    else setError(res.error);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="flex max-h-[92vh] w-full max-w-[760px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="h-1.5" style={{ backgroundColor: BLUE }} aria-hidden />
        <div className="flex items-start justify-between px-5 pb-1 pt-4">
          <div>
            <p className="text-[17px] font-extrabold text-[#1A1D23]">
              Buat Stock Opname Ascend
            </p>
            <p className="text-[11.5px] text-gray-500">
              Nomor SO dibuat otomatis (AA…). Item &amp; stok Ascend dihitung
              sampai tanggal SO.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded p-1 text-gray-400 hover:bg-gray-100 disabled:opacity-40"
            aria-label="Tutup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {loadError ? (
          <p className="m-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {loadError}
          </p>
        ) : !options ? (
          <div className="flex h-48 items-center justify-center gap-2 text-sm text-gray-400">
            <Loader2Icon className="h-4 w-4 animate-spin" /> Memuat…
          </div>
        ) : (
          <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto p-5 pt-3 md:grid-cols-[240px_1fr]">
            <div className="space-y-4">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-gray-600">
                  Tanggal SO
                </span>
                <input
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="h-10 w-full rounded-xl border px-3 text-sm outline-none focus:ring-2 focus:ring-blue-100"
                  style={{ borderColor: BORDER }}
                />
              </label>

              <div>
                <span className="mb-1 block text-xs font-medium text-gray-600">
                  Warehouse ({allWh ? "semua" : whIds.size})
                </span>
                <div
                  className="max-h-[280px] overflow-y-auto rounded-xl border p-1.5"
                  style={{ borderColor: BORDER }}
                >
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] font-bold hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={allWh}
                      onChange={(e) => setAllWh(e.target.checked)}
                      style={{ accentColor: BLUE }}
                    />
                    ALL
                  </label>
                  {options.warehouses.map((w) => (
                    <label
                      key={w.id}
                      className={`flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] hover:bg-gray-50 ${
                        allWh ? "opacity-50" : ""
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={allWh}
                        checked={allWh || whIds.has(w.id)}
                        onChange={() => setWhIds((p) => toggle(p, w.id))}
                        style={{ accentColor: BLUE }}
                      />
                      {w.name}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="min-w-0">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-gray-600">
                  Kategori &amp; Family ({famIds.size} dipilih)
                </span>
                <input
                  value={famSearch}
                  onChange={(e) => setFamSearch(e.target.value)}
                  placeholder="Cari family..."
                  className="h-8 w-44 rounded-lg border bg-[#F8F9FB] px-2.5 text-xs outline-none focus:border-blue-500"
                  style={{ borderColor: BORDER }}
                />
              </div>
              <div
                className="max-h-[360px] overflow-y-auto rounded-xl border p-1.5"
                style={{ borderColor: BORDER }}
              >
                {visibleCats.length === 0 && (
                  <p className="px-2 py-6 text-center text-xs text-gray-400">
                    Tidak ada family yang cocok.
                  </p>
                )}
                {visibleCats.map((c) => {
                  const ids = c.families.map((f) => f.id);
                  const on = ids.filter((id) => famIds.has(id)).length;
                  const open = q !== "" || openCats.has(c.id);
                  return (
                    <div key={c.id}>
                      <div className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-gray-50">
                        <input
                          type="checkbox"
                          checked={on === ids.length}
                          ref={(el) => {
                            if (el) el.indeterminate = on > 0 && on < ids.length;
                          }}
                          onChange={() => toggleCategory(ids)}
                          style={{ accentColor: BLUE }}
                          aria-label={`Pilih semua family ${c.name}`}
                        />
                        <button
                          type="button"
                          onClick={() => setOpenCats((p) => toggle(p, c.id))}
                          className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-[13px] font-bold text-[#1A1D23]"
                        >
                          <span className="w-3 text-gray-400">{open ? "▾" : "▸"}</span>
                          <span className="truncate">{c.name}</span>
                          <span className="ml-auto shrink-0 text-[11px] font-medium text-gray-400">
                            {on}/{ids.length}
                          </span>
                        </button>
                      </div>
                      {open && (
                        <div className="ml-7">
                          {c.families.map((f) => (
                            <label
                              key={f.id}
                              className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-[13px] hover:bg-gray-50"
                            >
                              <input
                                type="checkbox"
                                checked={famIds.has(f.id)}
                                onChange={() => setFamIds((p) => toggle(p, f.id))}
                                style={{ accentColor: BLUE }}
                              />
                              {f.name}
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {error && (
          <p className="mx-5 mb-2 text-xs text-red-600" role="alert">
            {error}
          </p>
        )}

        <div className="flex gap-2 border-t p-4" style={{ borderColor: BORDER }}>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="h-11 flex-1 rounded-xl border text-sm font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            style={{ borderColor: BORDER }}
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => void submit()}
            disabled={saving || !options}
            className="inline-flex h-11 flex-[1.4] items-center justify-center gap-2 rounded-xl text-sm font-bold text-white disabled:opacity-60"
            style={{ backgroundColor: BLUE }}
          >
            {saving && <Loader2Icon className="h-4 w-4 animate-spin" />}
            {saving ? "Menghitung stok Ascend…" : "Buat Stock Opname"}
          </button>
        </div>
      </div>
    </div>
  );
}

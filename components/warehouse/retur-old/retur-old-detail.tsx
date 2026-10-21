"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  deleteReturOldAction,
  deleteReturOldOutputAction,
  getReturOldDetailAction,
} from "@/app/(app)/warehouse/retur-old/actions";
import type {
  ReturOldHeader,
  ReturOldKategori,
  ReturOldOutput,
} from "@/services/retur-old-service";
import type { ReturOutput } from "@/services/retur-v3-service";
import { Loader2Icon, PlusIcon, TrashIcon } from "@/components/dashboard/icons";
import { PrintIcon } from "@/components/warehouse/retur-v3/retur-v3-icons";
import { ReturV3PrintDialog } from "@/components/warehouse/retur-v3/retur-v3-print-dialog";
import { ReturOldOutputDialog } from "./retur-old-output-dialog";
import {
  KATEGORI_META,
  KATEGORI_ORDER,
  fmtDate,
  fmtQty,
} from "./retur-old-format";

const PRIMARY = "#1E6FD9";
const BORDER = "#E2E6EA";

function toPrintable(o: ReturOldOutput): ReturOutput {
  return {
    labelCode: o.labelCode,
    dateCreate: o.dateCreate,
    namaJenis: o.namaJenis,
    kodeKategori: o.kodeKategori,
    kategori: o.kategori,
    uom: o.uom,
    blok: null,
    idLokasi: null,
    qty: o.qty,
    printCount: o.hasBeenPrinted,
    hasBeenPrinted: o.hasBeenPrinted > 0,
  };
}

export function ReturOldDetailPanel({
  noRetur,
  canCreate,
  canDelete,
  onChanged,
  onDeleted,
}: {
  noRetur: string;
  canCreate: boolean;
  canDelete: boolean;
  onChanged: () => void;
  onDeleted: () => void;
}) {
  const [header, setHeader] = useState<ReturOldHeader | null>(null);
  const [outputs, setOutputs] = useState<ReturOldOutput[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [printTargets, setPrintTargets] = useState<ReturOutput[] | null>(null);
  const [newLabels, setNewLabels] = useState<Set<string>>(new Set());
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await getReturOldDetailAction(noRetur);
    setLoading(false);
    if (res.ok) {
      setHeader(res.header);
      setOutputs(res.outputs);
      setError(null);
    } else {
      setError(res.error);
    }
  }, [noRetur]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await getReturOldDetailAction(noRetur);
      if (cancelled) return;
      setLoading(false);
      if (res.ok) {
        setHeader(res.header);
        setOutputs(res.outputs);
        setError(null);
      } else {
        setError(res.error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [noRetur]);

  const grouped = useMemo(
    () =>
      KATEGORI_ORDER.map((k) => {
        const rows = outputs.filter((o) => o.kodeKategori === k);
        return { k, rows, qty: rows.reduce((s, r) => s + r.qty, 0) };
      }),
    [outputs],
  );

  async function removeOutput(o: ReturOldOutput) {
    setBusy(o.labelCode);
    setActionError(null);
    const res = await deleteReturOldOutputAction(noRetur, o.kodeKategori, o.labelCode);
    setBusy(null);
    setConfirmDelete(null);
    if (res.ok) {
      await load();
      onChanged();
    } else {
      setActionError(res.error);
    }
  }

  async function removeHeader() {
    setBusy("header");
    setActionError(null);
    const res = await deleteReturOldAction(noRetur);
    setBusy(null);
    if (res.ok) onDeleted();
    else {
      setConfirmDelete(null);
      setActionError(res.error);
    }
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center gap-2 text-sm text-gray-400">
        <Loader2Icon className="h-4 w-4 animate-spin" /> Memuat…
      </div>
    );
  }
  if (error || !header) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-sm text-red-600">
        <span>{error ?? "Data tidak ditemukan"}</span>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            void load();
          }}
          className="rounded-full bg-blue-600 px-4 py-1.5 text-xs text-white"
        >
          Coba lagi
        </button>
      </div>
    );
  }

  const locked = header.isLocked;
  const canAdd = canCreate && !locked;
  const canRemove = canDelete && !locked;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="overflow-y-auto p-4 lg:p-5">
        {/* Header card */}
        <div className="rounded-2xl border bg-white p-4 shadow-sm" style={{ borderColor: BORDER }}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                No. Retur
              </p>
              <p className="text-[22px] font-extrabold leading-tight text-[#1A1D23]">
                {header.noRetur}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {locked && (
                <span className="rounded-md bg-gray-100 px-2 py-1 text-[11px] font-bold text-gray-500">
                  Periode terkunci
                </span>
              )}
              <button
                type="button"
                onClick={() => setPrintTargets(outputs.map(toPrintable))}
                disabled={outputs.length === 0}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                style={{ borderColor: BORDER }}
              >
                <PrintIcon className="h-4 w-4" /> Cetak Label
              </button>
              {canCreate && (
                <button
                  type="button"
                  onClick={() => setAddOpen(true)}
                  disabled={locked}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold text-white disabled:opacity-50"
                  style={{ backgroundColor: PRIMARY }}
                >
                  <PlusIcon className="h-4 w-4" /> Tambah Label
                </button>
              )}
            </div>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
            <Info label="Tanggal" value={fmtDate(header.tanggal)} />
            <Info label="Pembeli" value={header.namaPembeli ?? "-"} />
            <Info label="Invoice" value={header.invoice ?? "-"} />
          </dl>
        </div>

        {/* Ringkasan per kategori */}
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {grouped.map(({ k, rows, qty }) => {
            const m = KATEGORI_META[k];
            return (
              <div
                key={k}
                className="rounded-xl border bg-white p-3"
                style={{ borderColor: BORDER, borderTop: `3px solid ${m.color}` }}
              >
                <p className="text-[12px] font-bold" style={{ color: m.color }}>
                  {m.label}
                </p>
                <p className="mt-1 text-[20px] font-extrabold leading-none text-[#1A1D23]">
                  {rows.length}
                  <span className="ml-1 text-[11px] font-semibold text-gray-400">label</span>
                </p>
                <p className="mt-1 text-[11.5px] text-gray-500">Total {fmtQty(qty)} pcs</p>
              </div>
            );
          })}
        </div>

        {actionError && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
            {actionError}
          </p>
        )}

        {/* Daftar label */}
        <div
          className="mt-3 overflow-hidden rounded-2xl border bg-white shadow-sm"
          style={{ borderColor: BORDER }}
        >
          <div className="flex items-center justify-between px-4 py-3">
            <p className="text-[13.5px] font-extrabold text-[#1A1D23]">Label Output</p>
            <span className="text-[11.5px] text-gray-400">{outputs.length} label</span>
          </div>
          <div className="h-px" style={{ backgroundColor: BORDER }} />
          {outputs.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
              <p className="text-[13.5px] text-gray-500">Belum ada label output.</p>
              {canAdd && (
                <button
                  type="button"
                  onClick={() => setAddOpen(true)}
                  className="rounded-full px-4 py-1.5 text-xs font-bold text-white"
                  style={{ backgroundColor: PRIMARY }}
                >
                  Tambah Label Pertama
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-[12.5px]">
                <thead className="bg-gray-50 text-[11px] uppercase tracking-wide text-gray-400">
                  <tr>
                    <th className="px-4 py-2 text-left font-semibold">Label</th>
                    <th className="px-2 py-2 text-left font-semibold">Jenis</th>
                    <th className="px-2 py-2 text-right font-semibold">Qty</th>
                    <th className="px-2 py-2 text-center font-semibold">Cetak</th>
                    <th className="w-12 px-2 py-2" />
                  </tr>
                </thead>
                <tbody>
                  {outputs.map((o) => {
                    const m = KATEGORI_META[o.kodeKategori as ReturOldKategori];
                    const fresh = newLabels.has(o.labelCode);
                    const confirming = confirmDelete === o.labelCode;
                    return (
                      <tr
                        key={o.labelCode}
                        className="border-t"
                        style={{
                          borderColor: BORDER,
                          backgroundColor: fresh ? "#F0F7FF" : undefined,
                        }}
                      >
                        <td className="px-4 py-2">
                          <div className="flex items-center gap-2">
                            <span
                              className="rounded-md px-1.5 py-0.5 text-[10px] font-bold"
                              style={{ backgroundColor: `${m.color}1A`, color: m.color }}
                            >
                              {m.short}
                            </span>
                            <span className="font-bold text-[#1A1D23]">{o.labelCode}</span>
                          </div>
                        </td>
                        <td className="px-2 py-2 text-[#374151]">{o.namaJenis ?? "-"}</td>
                        <td className="px-2 py-2 text-right font-semibold">
                          {fmtQty(o.qty)} <span className="text-gray-400">{o.uom}</span>
                        </td>
                        <td className="px-2 py-2 text-center">
                          {o.hasBeenPrinted > 0 ? (
                            <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10.5px] font-bold text-emerald-700">
                              {o.hasBeenPrinted}×
                            </span>
                          ) : (
                            <span className="text-[10.5px] text-gray-400">belum</span>
                          )}
                        </td>
                        <td className="px-2 py-2">
                          <div className="flex items-center justify-end gap-0.5">
                            <button
                              type="button"
                              onClick={() => setPrintTargets([toPrintable(o)])}
                              className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                              title="Cetak label"
                              aria-label={`Cetak ${o.labelCode}`}
                            >
                              <PrintIcon className="h-4 w-4" />
                            </button>
                            {canRemove &&
                              (confirming ? (
                                <button
                                  type="button"
                                  onClick={() => void removeOutput(o)}
                                  disabled={busy === o.labelCode}
                                  className="rounded bg-red-600 px-2 py-1 text-[10.5px] font-bold text-white disabled:opacity-60"
                                >
                                  {busy === o.labelCode ? "…" : "Hapus?"}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDelete(o.labelCode)}
                                  className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                                  title="Hapus label"
                                  aria-label={`Hapus ${o.labelCode}`}
                                >
                                  <TrashIcon className="h-4 w-4" />
                                </button>
                              ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Hapus header */}
        {canRemove && outputs.length === 0 && (
          <div className="mt-4 flex justify-end">
            {confirmDelete === "__header" ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-gray-500">Hapus retur {header.noRetur}?</span>
                <button
                  type="button"
                  onClick={() => void removeHeader()}
                  disabled={busy === "header"}
                  className="rounded bg-red-600 px-3 py-1.5 font-bold text-white disabled:opacity-60"
                >
                  {busy === "header" ? "Menghapus…" : "Ya, hapus"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(null)}
                  className="rounded border px-3 py-1.5 font-semibold text-gray-600"
                  style={{ borderColor: BORDER }}
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete("__header")}
                className="text-xs font-semibold text-red-600 hover:underline"
              >
                Hapus retur ini
              </button>
            )}
          </div>
        )}
      </div>

      {addOpen && (
        <ReturOldOutputDialog
          noRetur={noRetur}
          onClose={() => setAddOpen(false)}
          onSaved={async (labels) => {
            setAddOpen(false);
            setNewLabels(new Set(labels));
            await load();
            onChanged();
          }}
        />
      )}

      {printTargets && (
        <ReturV3PrintDialog
          outputs={printTargets}
          onPrinted={() => {
            void load();
          }}
          onClose={() => setPrintTargets(null)}
        />
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </dt>
      <dd className="mt-0.5 truncate text-[13.5px] font-semibold text-[#1A1D23]" title={value}>
        {value}
      </dd>
    </div>
  );
}

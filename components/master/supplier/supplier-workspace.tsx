"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  deleteSupplierAction,
  getSupplierListAction,
  saveSupplierAction,
} from "@/app/(app)/master/supplier/actions";
import type { SupplierRow } from "@/services/master-supplier-service";
import {
  Loader2Icon,
  PlusIcon,
  RotateCcwIcon,
  TrashIcon,
  TruckIcon,
  X,
} from "@/components/dashboard/icons";

const BORDER = "#E2E6EA";
const PRIMARY = "#1E6FD9";

type StatusFilter = "all" | "active" | "inactive";

function PencilIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function SearchGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function SupplierWorkspace({
  canCreate,
  canUpdate,
  canDelete,
}: {
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const [rows, setRows] = useState<SupplierRow[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [dialog, setDialog] = useState<
    { mode: "create" } | { mode: "edit"; row: SupplierRow } | null
  >(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setListError(null);
    const res = await getSupplierListAction();
    setLoading(false);
    if (res.ok) setRows(res.rows);
    else setListError(res.error);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await getSupplierListAction();
      if (cancelled) return;
      setLoading(false);
      if (res.ok) setRows(res.rows);
      else setListError(res.error);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (rows ?? []).filter((r) => {
      if (status === "active" && !r.enable) return false;
      if (status === "inactive" && r.enable) return false;
      return (
        !q ||
        r.namaSupplier.toLowerCase().includes(q) ||
        r.initial.toLowerCase().includes(q)
      );
    });
  }, [rows, search, status]);

  const aktifCount = useMemo(
    () => (rows ?? []).filter((r) => r.enable).length,
    [rows],
  );

  async function remove(row: SupplierRow) {
    if (busyId != null) return;
    setBusyId(row.idSupplier);
    setActionError(null);
    const res = await deleteSupplierAction(row.idSupplier);
    setBusyId(null);
    setConfirmId(null);
    if (res.ok) {
      setToast(`${row.namaSupplier} dihapus`);
      await load();
    } else {
      setActionError(res.error);
    }
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-[#F3F5F8]">
      {/* Header */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-b bg-white px-5 py-3.5"
        style={{ borderColor: BORDER }}
      >
        <div className="flex items-center gap-3">
          <span
            className="grid h-10 w-10 place-items-center rounded-xl text-white"
            style={{ backgroundColor: PRIMARY }}
          >
            <TruckIcon className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-[17px] font-extrabold leading-tight text-[#1A1D23]">
              Master Supplier
            </h1>
            <p className="text-[12px] text-gray-500">
              Kelola data supplier bahan baku dan barang dagang
            </p>
          </div>
        </div>
        {rows && (
          <div className="flex items-center gap-2 text-[12px]">
            <span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">
              {aktifCount} aktif
            </span>
            <span className="rounded-full bg-gray-100 px-3 py-1 font-semibold text-gray-600">
              {rows.length} total
            </span>
          </div>
        )}
      </div>

      <div className="flex min-h-0 flex-1 flex-col p-3 lg:p-4">
        <section
          className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border bg-white shadow-sm"
          style={{ borderColor: BORDER }}
        >
          <div className="h-1 shrink-0" style={{ backgroundColor: PRIMARY }} aria-hidden />
          <div className="flex flex-wrap items-center gap-2 px-4 py-3">
            <div className="mr-auto min-w-0">
              <p className="text-[15px] font-extrabold text-[#1A1D23]">Daftar Supplier</p>
              <p className="text-[11.5px] text-gray-500">
                {filtered.length} dari {rows?.length ?? 0} supplier
              </p>
            </div>

            <div className="relative">
              <SearchGlyph className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama / initial..."
                className="h-9 w-[220px] rounded-[10px] border bg-[#F8F9FB] pl-9 pr-3 text-sm outline-none focus:border-blue-500"
                style={{ borderColor: BORDER }}
              />
            </div>

            <div
              className="inline-flex rounded-[10px] border bg-[#F8F9FB] p-0.5 text-[12px] font-semibold"
              style={{ borderColor: BORDER }}
              role="group"
              aria-label="Filter status"
            >
              {(
                [
                  ["all", "Semua"],
                  ["active", "Aktif"],
                  ["inactive", "Tidak Aktif"],
                ] as const
              ).map(([v, label]) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setStatus(v)}
                  className="rounded-lg px-3 py-1.5 transition"
                  style={{
                    backgroundColor: status === v ? "#fff" : "transparent",
                    color: status === v ? PRIMARY : "#6B7280",
                    boxShadow: status === v ? "0 1px 2px rgba(0,0,0,.08)" : undefined,
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void load()}
              className="rounded p-2 text-gray-400 hover:bg-gray-100"
              title="Muat ulang"
              aria-label="Muat ulang"
            >
              <RotateCcwIcon className="h-4 w-4" />
            </button>

            {canCreate && (
              <button
                type="button"
                onClick={() => setDialog({ mode: "create" })}
                className="inline-flex h-9 items-center gap-1.5 rounded-[10px] px-3.5 text-[13px] font-bold text-white hover:brightness-110"
                style={{ backgroundColor: PRIMARY }}
              >
                <PlusIcon className="h-4 w-4" /> Tambah Supplier
              </button>
            )}
          </div>
          <div className="h-px shrink-0" style={{ backgroundColor: BORDER }} />

          {actionError && (
            <p className="mx-4 mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
              {actionError}
            </p>
          )}

          <div className="min-h-0 flex-1 overflow-auto">
            {loading && !rows ? (
              <div className="flex h-40 items-center justify-center gap-2 text-sm text-gray-400">
                <Loader2Icon className="h-4 w-4 animate-spin" /> Memuat…
              </div>
            ) : listError ? (
              <div className="flex h-40 flex-col items-center justify-center gap-2 px-4 text-center text-sm text-red-600">
                {listError}
                <button
                  type="button"
                  onClick={() => void load()}
                  className="rounded-full bg-blue-600 px-4 py-1.5 text-xs text-white"
                >
                  Coba lagi
                </button>
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex h-40 items-center justify-center text-center text-[13.5px] text-gray-500">
                {(rows?.length ?? 0) === 0
                  ? "Belum ada data supplier."
                  : "Tidak ada supplier yang cocok dengan filter."}
              </div>
            ) : (
              <table className="w-full min-w-[620px] text-[13px]">
                <thead className="sticky top-0 z-10 bg-gray-50 text-[11px] uppercase tracking-wide text-gray-400">
                  <tr>
                    <th className="w-16 px-4 py-2.5 text-left font-semibold">No</th>
                    <th className="px-2 py-2.5 text-left font-semibold">Nama Supplier</th>
                    <th className="px-2 py-2.5 text-left font-semibold">Initial</th>
                    <th className="px-2 py-2.5 text-left font-semibold">No. Tlp/HP</th>
                    <th className="px-2 py-2.5 text-center font-semibold">Status</th>
                    {(canUpdate || canDelete) && <th className="w-28 px-3 py-2.5" />}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => {
                    const confirming = confirmId === r.idSupplier;
                    return (
                      <tr
                        key={r.idSupplier}
                        className="border-t transition hover:bg-gray-50/70"
                        style={{ borderColor: BORDER, opacity: r.enable ? 1 : 0.6 }}
                      >
                        <td className="px-4 py-2.5 font-mono text-[12px] text-gray-400">
                          {r.idSupplier}
                        </td>
                        <td className="px-2 py-2.5 font-bold text-[#1A1D23]">
                          {r.namaSupplier}
                        </td>
                        <td className="px-2 py-2.5 text-[#374151]">
                          {r.initial || <span className="text-gray-300">-</span>}
                        </td>
                        <td className="px-2 py-2.5 text-[#374151]">
                          {r.noTlp || <span className="text-gray-300">-</span>}
                        </td>
                        <td className="px-2 py-2.5 text-center">
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                            style={{
                              backgroundColor: r.enable ? "#E8F7F0" : "#F1F2F4",
                              color: r.enable ? "#0F8A6E" : "#6B7280",
                            }}
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: r.enable ? "#0F8A6E" : "#9CA3AF" }}
                            />
                            {r.enable ? "Aktif" : "Tidak Aktif"}
                          </span>
                        </td>
                        {(canUpdate || canDelete) && (
                          <td className="px-3 py-2.5">
                            <div className="flex items-center justify-end gap-0.5">
                              {confirming ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => void remove(r)}
                                    disabled={busyId === r.idSupplier}
                                    className="rounded bg-red-600 px-2 py-1 text-[10.5px] font-bold text-white disabled:opacity-60"
                                  >
                                    {busyId === r.idSupplier ? "…" : "Hapus?"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmId(null)}
                                    className="rounded p-1 text-gray-400 hover:bg-gray-100"
                                    aria-label="Batal"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </>
                              ) : (
                                <>
                                  {canUpdate && (
                                    <button
                                      type="button"
                                      onClick={() => setDialog({ mode: "edit", row: r })}
                                      className="rounded p-1.5 text-gray-400 hover:bg-blue-50 hover:text-blue-600"
                                      title="Ubah"
                                      aria-label={`Ubah ${r.namaSupplier}`}
                                    >
                                      <PencilIcon className="h-4 w-4" />
                                    </button>
                                  )}
                                  {canDelete && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setActionError(null);
                                        setConfirmId(r.idSupplier);
                                      }}
                                      className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                                      title="Hapus"
                                      aria-label={`Hapus ${r.namaSupplier}`}
                                    >
                                      <TrashIcon className="h-4 w-4" />
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#1A1D23] px-4 py-2 text-[13px] font-semibold text-white shadow-lg">
          {toast}
        </div>
      )}

      {dialog && (
        <SupplierFormDialog
          row={dialog.mode === "edit" ? dialog.row : null}
          onClose={() => setDialog(null)}
          onSaved={async (msg) => {
            setDialog(null);
            setToast(msg);
            await load();
          }}
        />
      )}
    </div>
  );
}

function SupplierFormDialog({
  row,
  onClose,
  onSaved,
}: {
  row: SupplierRow | null;
  onClose: () => void;
  onSaved: (message: string) => void | Promise<void>;
}) {
  const edit = row != null;
  const [nama, setNama] = useState(row?.namaSupplier ?? "");
  const [initial, setInitial] = useState(row?.initial ?? "");
  const [noTlp, setNoTlp] = useState(row?.noTlp ?? "");
  const [enable, setEnable] = useState(row?.enable ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (saving) return;
    if (!nama.trim()) return setError("Nama supplier wajib diisi");
    setSaving(true);
    setError(null);
    const res = await saveSupplierAction(row?.idSupplier ?? null, {
      namaSupplier: nama.trim(),
      initial: initial.trim(),
      noTlp: noTlp.trim(),
      enable,
    });
    setSaving(false);
    if (res.ok) await onSaved(edit ? "Perubahan disimpan" : "Supplier ditambahkan");
    else setError(res.error);
  }

  const inputCls =
    "h-11 w-full rounded-xl border px-3 text-sm outline-none focus:ring-2 focus:ring-blue-100";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="flex max-h-[92vh] w-full max-w-[460px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="h-1.5" style={{ backgroundColor: PRIMARY }} aria-hidden />
        <div className="flex items-start justify-between px-5 pb-1 pt-4">
          <div>
            <p className="text-[17px] font-extrabold text-[#1A1D23]">
              {edit ? "Ubah Supplier" : "Tambah Supplier"}
            </p>
            <p className="text-[11.5px] text-gray-500">
              {edit ? `ID ${row.idSupplier}` : "ID dibuat otomatis saat disimpan"}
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
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-600">Nama Supplier</span>
            <input
              value={nama}
              maxLength={100}
              onChange={(e) => setNama(e.target.value)}
              autoFocus
              className={inputCls}
              style={{ borderColor: BORDER }}
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-gray-600">Initial</span>
              <input
                value={initial}
                maxLength={25}
                onChange={(e) => setInitial(e.target.value)}
                className={inputCls}
                style={{ borderColor: BORDER }}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-gray-600">No. Tlp/HP</span>
              <input
                value={noTlp}
                maxLength={25}
                inputMode="tel"
                onChange={(e) => setNoTlp(e.target.value.replace(/[^0-9\-.,]/g, ""))}
                className={inputCls}
                style={{ borderColor: BORDER }}
              />
            </label>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={enable}
            onClick={() => setEnable((v) => !v)}
            className="flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left"
            style={{ borderColor: BORDER }}
          >
            <span>
              <span className="block text-[13px] font-semibold text-[#1A1D23]">
                Supplier aktif
              </span>
              <span className="block text-[11px] text-gray-500">
                Supplier tidak aktif tidak muncul di pilihan transaksi
              </span>
            </span>
            <span
              className="relative h-6 w-11 shrink-0 rounded-full transition"
              style={{ backgroundColor: enable ? PRIMARY : "#D1D5DB" }}
            >
              <span
                className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all"
                style={{ left: enable ? 22 : 2 }}
              />
            </span>
          </button>

          {error && (
            <p className="text-xs text-red-600" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="flex gap-2 border-t p-4" style={{ borderColor: BORDER }}>
          <button
            type="button"
            onClick={onClose}
            className="h-11 flex-1 rounded-xl border text-sm font-bold text-gray-600 hover:bg-gray-50"
            style={{ borderColor: BORDER }}
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => void submit()}
            disabled={saving}
            className="inline-flex h-11 flex-[1.4] items-center justify-center gap-2 rounded-xl text-sm font-bold text-white disabled:opacity-60"
            style={{ backgroundColor: PRIMARY }}
          >
            {saving && <Loader2Icon className="h-4 w-4 animate-spin" />}
            {edit ? "Simpan Perubahan" : "Simpan"}
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  createReturOldAction,
  getReturOldListAction,
  getReturOldMastersAction,
} from "@/app/(app)/warehouse/retur-old/actions";
import type { ReturOldHeader } from "@/services/retur-old-service";
import type { PembeliOption } from "@/services/retur-v3-service";
import {
  Loader2Icon,
  PlusIcon,
  RotateCcwIcon,
  X,
} from "@/components/dashboard/icons";
import {
  CalendarIcon,
  PersonIcon,
  SearchIcon,
} from "@/components/warehouse/retur-v3/retur-v3-icons";
import { SearchSelect } from "@/components/warehouse/retur-v3/retur-v3-create-dialog";
import { ReturOldDetailPanel } from "./retur-old-detail";
import { fmtDate, todayIso } from "./retur-old-format";

const PRIMARY = "#1E6FD9";
const BORDER = "#E2E6EA";
const SELECTED_BG = "#E9F2FF";
const PAGE_SIZE = 20;

export function ReturOldWorkspace({
  canCreate,
  canDelete,
}: {
  canCreate: boolean;
  canDelete: boolean;
}) {
  const [items, setItems] = useState<ReturOldHeader[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const t = window.setTimeout(() => setQuery(search.trim()), 350);
    return () => window.clearTimeout(t);
  }, [search]);

  const rangeValid = !dateFrom || !dateTo || dateFrom <= dateTo;

  useEffect(() => {
    if (!rangeValid) return;
    let cancelled = false;
    void (async () => {
      setLoading(true);
      const res = await getReturOldListAction({
        page: 1,
        pageSize: PAGE_SIZE,
        search: query,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
      });
      if (cancelled) return;
      setLoading(false);
      if (res.ok) {
        setItems(res.items);
        setPage(res.page);
        setTotalPages(res.totalPages);
        setError(null);
      } else {
        setItems([]);
        setError(res.error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, query, dateFrom, dateTo, rangeValid]);

  const loadMore = useCallback(async () => {
    if (loadingMore || page >= totalPages) return;
    setLoadingMore(true);
    const res = await getReturOldListAction({
      page: page + 1,
      pageSize: PAGE_SIZE,
      search: query,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    });
    setLoadingMore(false);
    if (res.ok) {
      setItems((prev) => [...prev, ...res.items]);
      setPage(res.page);
      setTotalPages(res.totalPages);
    }
  }, [loadingMore, page, totalPages, query, dateFrom, dateTo]);

  const refresh = useCallback(() => setReloadKey((k) => k + 1), []);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const hasMore = page < totalPages;
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || loading || loadingMore) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) void loadMore();
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, loading, loadingMore, items.length, page, loadMore]);

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden lg:flex-row">
      <div
        className="relative flex max-h-[45vh] min-h-0 w-full shrink-0 flex-col border-b bg-white lg:max-h-none lg:w-[400px] lg:border-b-0 lg:border-r"
        style={{ borderColor: BORDER }}
      >
        <div className="space-y-2 p-3 pb-2.5">
          <div className="flex items-center gap-2">
            <div className="relative min-w-0 flex-1">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari no. retur / invoice / pembeli..."
                className="h-10 w-full rounded-[10px] border bg-[#F8F9FB] pl-9 pr-8 text-sm outline-none focus:border-blue-500"
                style={{ borderColor: BORDER }}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label="Bersihkan pencarian"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={refresh}
              className="rounded p-2 text-gray-400 hover:bg-gray-100"
              title="Muat ulang"
            >
              <RotateCcwIcon className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label="Dari tanggal"
              className="h-9 min-w-0 flex-1 rounded-[10px] border bg-[#F8F9FB] px-2 text-xs outline-none focus:border-blue-500"
              style={{ borderColor: rangeValid ? BORDER : "#D32F2F" }}
            />
            <span className="text-gray-400">→</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label="Sampai tanggal"
              className="h-9 min-w-0 flex-1 rounded-[10px] border bg-[#F8F9FB] px-2 text-xs outline-none focus:border-blue-500"
              style={{ borderColor: rangeValid ? BORDER : "#D32F2F" }}
            />
            {(dateFrom || dateTo) && (
              <button
                type="button"
                onClick={() => {
                  setDateFrom("");
                  setDateTo("");
                }}
                className="rounded p-1.5 text-gray-500 hover:bg-gray-100"
                title="Hapus filter tanggal"
                aria-label="Hapus filter tanggal"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          {!rangeValid && (
            <p className="text-[11px] text-red-600">
              Tanggal awal tidak boleh melewati tanggal akhir.
            </p>
          )}
        </div>
        <div className="h-px" style={{ backgroundColor: BORDER }} />
        <div className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-24 pt-2.5">
          {loading ? (
            <div className="flex h-32 items-center justify-center gap-2 text-sm text-gray-400">
              <Loader2Icon className="h-4 w-4 animate-spin" /> Memuat…
            </div>
          ) : error ? (
            <div className="flex h-32 flex-col items-center justify-center gap-1 px-4 text-center text-sm text-red-600">
              <span>{error}</span>
              <button
                type="button"
                onClick={refresh}
                className="mt-1 rounded-full bg-blue-600 px-4 py-1.5 text-xs text-white"
              >
                Coba lagi
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-[13.5px] text-gray-500">
              Tidak ada data.
            </div>
          ) : (
            <div className="space-y-2">
              {items.map((h) => (
                <ReturCard
                  key={h.noRetur}
                  header={h}
                  selected={h.noRetur === selected}
                  onTap={() => setSelected(h.noRetur)}
                />
              ))}
              {hasMore && <div ref={sentinelRef} className="h-px" aria-hidden />}
              {loadingMore && (
                <div className="flex items-center justify-center gap-1.5 py-2 text-xs text-gray-400">
                  <Loader2Icon className="h-3.5 w-3.5 animate-spin" /> Memuat data
                  berikutnya…
                </div>
              )}
            </div>
          )}
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="absolute bottom-5 right-5 grid h-12 w-12 place-items-center rounded-full text-white shadow-lg transition hover:brightness-110"
            style={{ backgroundColor: PRIMARY }}
            title="Buat Retur Baru"
            aria-label="Buat Retur Baru"
          >
            <PlusIcon className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="min-h-0 min-w-0 flex-1 bg-[#F3F5F8]">
        {selected ? (
          <ReturOldDetailPanel
            key={selected}
            noRetur={selected}
            canCreate={canCreate}
            canDelete={canDelete}
            onChanged={refresh}
            onDeleted={() => {
              setSelected(null);
              refresh();
            }}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-gray-400">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              className="h-12 w-12 text-gray-300"
              aria-hidden
            >
              <path d="M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1z" />
              <path d="M8 6H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-2" />
            </svg>
            <p className="text-[13.5px]">Pilih retur dari daftar di sebelah kiri</p>
          </div>
        )}
      </div>

      {createOpen && (
        <CreateHeaderDialog
          onClose={() => setCreateOpen(false)}
          onCreated={(noRetur) => {
            setCreateOpen(false);
            setSelected(noRetur);
            refresh();
          }}
        />
      )}
    </div>
  );
}

function ReturCard({
  header,
  selected,
  onTap,
}: {
  header: ReturOldHeader;
  selected: boolean;
  onTap: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onTap}
      className="w-full rounded-[10px] border p-3 text-left transition"
      style={{
        borderColor: selected ? PRIMARY : BORDER,
        borderWidth: selected ? 1.4 : 1,
        backgroundColor: selected ? SELECTED_BG : "#fff",
      }}
    >
      <div className="flex items-start gap-2">
        <p
          className="min-w-0 flex-1 truncate text-[13.5px] font-extrabold"
          style={{ color: selected ? "#0C66E4" : "#1A1D23" }}
        >
          {header.noRetur}
        </p>
        {header.isLocked && (
          <span className="shrink-0 rounded-md bg-gray-100 px-2 py-0.5 text-[10.5px] font-bold text-gray-500">
            Terkunci
          </span>
        )}
      </div>
      {header.invoice && (
        <p className="mt-0.5 truncate text-[11px] text-gray-500">
          Invoice {header.invoice}
        </p>
      )}
      <div className="mt-1.5 flex items-center gap-1">
        <PersonIcon className="h-3.5 w-3.5 shrink-0 text-gray-500" />
        <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-[#374151]">
          {header.namaPembeli ?? "-"}
        </span>
      </div>
      <div className="mt-1 flex items-center gap-1.5 text-[12px] text-[#6B7280]">
        <CalendarIcon className="h-3 w-3 shrink-0 text-gray-500" />
        <span className="truncate">{fmtDate(header.tanggal)}</span>
      </div>
    </button>
  );
}

function CreateHeaderDialog({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (noRetur: string) => void;
}) {
  const [pembeli, setPembeli] = useState<PembeliOption[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [tanggal, setTanggal] = useState(todayIso());
  const [idPembeli, setIdPembeli] = useState<number | null>(null);
  const [invoice, setInvoice] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await getReturOldMastersAction();
      if (cancelled) return;
      if (res.ok) setPembeli(res.masters.pembeli);
      else setLoadError(res.error);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function submit() {
    if (saving) return;
    if (!tanggal) return setError("Tanggal wajib diisi");
    if (!idPembeli) return setError("Pembeli wajib dipilih");
    setSaving(true);
    setError(null);
    const res = await createReturOldAction({ tanggal, idPembeli, invoice });
    setSaving(false);
    if (res.ok) onCreated(res.noRetur);
    else setError(res.error);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-[440px] rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between px-5 pb-1 pt-5">
          <div>
            <p className="text-[17px] font-extrabold text-[#1A1D23]">Retur Baru</p>
            <p className="text-[11.5px] text-gray-500">Buat header, lalu tambah label output</p>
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
        <div className="space-y-4 p-5 pt-3">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-600">Tanggal</span>
            <input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="h-11 w-full rounded-xl border px-3 text-sm outline-none focus:ring-2 focus:ring-blue-100"
              style={{ borderColor: BORDER }}
            />
          </label>
          <div>
            <span className="mb-1 block text-xs font-medium text-gray-600">Pembeli</span>
            {loadError ? (
              <p className="text-xs text-red-600">{loadError}</p>
            ) : !pembeli ? (
              <div className="flex h-11 items-center gap-2 text-sm text-gray-400">
                <Loader2Icon className="h-4 w-4 animate-spin" /> Memuat pembeli…
              </div>
            ) : (
              <SearchSelect
                placeholder="Pilih pembeli"
                searchHint="Cari pembeli..."
                value={idPembeli}
                options={pembeli.map((p) => ({ id: p.idPembeli, nama: p.namaPembeli }))}
                onChange={setIdPembeli}
              />
            )}
          </div>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-600">
              Invoice <span className="text-gray-400">(opsional)</span>
            </span>
            <input
              value={invoice}
              maxLength={30}
              onChange={(e) => setInvoice(e.target.value)}
              placeholder="mis. /08/26/0003"
              className="h-11 w-full rounded-xl border px-3 text-sm outline-none focus:ring-2 focus:ring-blue-100"
              style={{ borderColor: BORDER }}
            />
          </label>
          {error && (
            <p className="text-xs text-red-600" role="alert">
              {error}
            </p>
          )}
          <button
            type="button"
            onClick={() => void submit()}
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white disabled:opacity-60"
            style={{ backgroundColor: PRIMARY }}
          >
            {saving && <Loader2Icon className="h-4 w-4 animate-spin" />}
            Simpan Header
          </button>
        </div>
      </div>
    </div>
  );
}

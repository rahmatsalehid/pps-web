"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  getMyWorkItemsAction,
  getMyWorkSummaryAction,
} from "@/app/(app)/my-work/actions";
import { Loader2Icon } from "@/components/dashboard/icons";
import type {
  MyWorkItem,
  MyWorkItems,
  MyWorkSummary,
} from "@/services/my-work-service";

/** Layar tujuan tiap `module` dari backend. */
const MODULE_HREF: Record<string, string> = {
  washing: "/production/washing",
  broker: "/production/broker",
  crusher: "/production/crusher",
  mixer: "/production/mixer",
  inject: "/production/inject",
  gilingan: "/production/gilingan",
  "hot-stamp": "/production/stamping",
  "key-fitting": "/production/pasang-kunci",
  spanner: "/production/spanner",
  packing: "/production/packing",
  "label-washing": "/label/washing",
  "label-broker": "/label/broker",
  "label-mixer": "/label/mixer",
  "label-crusher": "/label/crusher",
  "label-gilingan": "/label/gilingan",
  "label-bonggolan": "/label/bonggolan",
  "label-furniture-wip": "/label/furniture-wip",
  "label-packing": "/label/packing",
  "label-reject": "/label/reject",
  "label-barang-dagang": "/label/barang-dagang",
  "stock-opname": "/operasional/stock-opname",
  spk: "/production/spk-barang-jadi",
  retur: "/warehouse/retur-v3",
};

/** Produksi & stock opname punya halaman per nomor; sisanya menerima `?no=`. */
function itemHref(module: string, no: string): string | null {
  const base = MODULE_HREF[module];
  if (!base) return null;
  const hasDetailPage =
    module !== "spk" &&
    (base.startsWith("/production/") || module === "stock-opname");
  return hasDetailPage
    ? `${base}/${encodeURIComponent(no)}`
    : `${base}?no=${encodeURIComponent(no)}`;
}

const SEARCH_DEBOUNCE_MS = 350;
const PANEL = "rounded-xl border border-[#DFE1E6] bg-white";

export function MyWorkWorkspace() {
  const [summary, setSummary] = useState<MyWorkSummary | null>(null);
  const [summaryError, setSummaryError] = useState("");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [data, setData] = useState<MyWorkItems | null>(null);
  // Hasil permintaan terakhir yang sudah dijawab.
  const [answered, setAnswered] = useState({ token: "", error: "" });
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [copied, setCopied] = useState("");
  const request = useRef(0);

  useEffect(() => {
    void getMyWorkSummaryAction().then((res) => {
      if (!res.ok) {
        setSummaryError(res.error);
        return;
      }
      setSummaryError("");
      setSummary(res.summary);
      // Pertahankan pilihan; selain itu antrian pertama yang berisi.
      setSelectedKey((key) => {
        const { queues } = res.summary;
        if (key && queues.some((q) => q.key === key)) return key;
        return (queues.find((q) => (q.count ?? 0) > 0) ?? queues[0])?.key ?? null;
      });
    });
  }, [reload]);

  useEffect(() => {
    const t = setTimeout(() => setQuery(search), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    if (!selectedKey) return;
    const id = ++request.current;
    const token = `${selectedKey}|${query}|${reload}`;
    void getMyWorkItemsAction(selectedKey, query).then((res) => {
      if (id !== request.current) return; // jawaban lama, abaikan
      setAnswered({ token, error: res.ok ? "" : res.error });
      if (res.ok) setData(res.data);
    });
  }, [selectedKey, query, reload]);

  const loadingItems = answered.token !== `${selectedKey}|${query}|${reload}`;
  const itemsError = loadingItems ? "" : answered.error;
  const queue = summary?.queues.find((q) => q.key === selectedKey);
  // Data antrian sebelumnya tidak ditampilkan saat pindah antrian.
  const current = data?.key === selectedKey ? data : null;
  const selected = current?.items.find((i) => i.id === selectedId) ?? null;

  async function copyNo(no: string) {
    try {
      await navigator.clipboard.writeText(no);
      setCopied(no);
    } catch {
      setCopied("");
    }
  }

  if (!summary) {
    return (
      <div className={`${PANEL} p-8 text-center text-sm text-[#6B778C]`}>
        {summaryError ? (
          <>
            <p className="font-semibold text-[#172B4D]">My Work belum dapat dimuat</p>
            <p className="mt-1">{summaryError}</p>
            <button
              type="button"
              onClick={() => setReload((n) => n + 1)}
              className="mt-3 font-semibold text-[#0052CC] hover:underline"
            >
              Coba lagi
            </button>
          </>
        ) : (
          <Loader2Icon className="mx-auto h-5 w-5 animate-spin" />
        )}
      </div>
    );
  }

  if (summary.queues.length === 0) {
    return (
      <div className={`${PANEL} p-8 text-center text-sm text-[#6B778C]`}>
        <p className="font-semibold text-[#172B4D]">Belum ada antrian untuk Anda</p>
        <p className="mt-1">
          My Work menampilkan pekerjaan dari modul yang Anda punya aksesnya.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {summary.queues.map((q) => {
            const failed = q.count === null;
            return (
              <button
                key={q.key}
                type="button"
                aria-pressed={q.key === selectedKey}
                onClick={() => {
                  setSelectedKey(q.key);
                  setSelectedId(null);
                }}
                title={failed ? (q.error ?? "") : undefined}
                className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left ${
                  q.key === selectedKey
                    ? "border-[#0052CC] bg-[#DEEBFF]"
                    : "border-[#DFE1E6] bg-white hover:bg-[#F7F8F9]"
                }`}
              >
                <span className="flex-1 text-[13px] font-semibold text-[#172B4D]">
                  {q.label}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                    failed
                      ? "bg-red-100 text-red-700"
                      : q.count
                        ? "bg-amber-100 text-amber-800"
                        : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {failed ? "!" : q.count}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-[#6B778C]">
          {summary.total} total pekerjaan tertunda di seluruh kategori.
        </p>
      </div>

      <div className={`${PANEL} flex gap-2 p-3`}>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nomor dokumen, nomor label, atau keterangan..."
          aria-label="Cari pekerjaan"
          className="min-w-0 flex-1 rounded-lg border border-[#DFE1E6] px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#0052CC]"
        />
        <button
          type="button"
          onClick={() => setReload((n) => n + 1)}
          className="rounded-lg border border-[#DFE1E6] px-3 text-sm font-semibold text-[#172B4D] hover:bg-[#F7F8F9]"
        >
          Muat ulang
        </button>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
        <div className={PANEL}>
          <div className="flex items-center justify-between border-b border-[#DFE1E6] px-4 py-3">
            <h2 className="text-sm font-bold text-[#172B4D]">{queue?.label}</h2>
            {loadingItems && <Loader2Icon className="h-4 w-4 animate-spin text-[#6B778C]" />}
          </div>
          {itemsError ? (
            <p className="px-4 py-8 text-center text-sm text-red-700">{itemsError}</p>
          ) : !current ? (
            <p className="px-4 py-8 text-center text-sm text-[#6B778C]">Memuat...</p>
          ) : current.items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-[#6B778C]">
              {query.trim()
                ? `Tidak ada hasil untuk "${query.trim()}".`
                : "Tidak ada pekerjaan di antrian ini."}
            </p>
          ) : (
            <ul className="max-h-[60vh] overflow-y-auto">
              {current.items.map((item) => (
                <li key={item.id} className="border-b border-[#F1F2F4] last:border-b-0">
                  <button
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-left ${
                      item.id === selectedId ? "bg-[#DEEBFF]" : "hover:bg-[#F7F8F9]"
                    }`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-bold text-[#172B4D]">
                        {item.no}
                      </span>
                      <span className="block truncate text-xs text-[#6B778C]">
                        {[item.title, item.subtitle].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    <span className="text-xs text-[#6B778C]">{item.date}</span>
                  </button>
                </li>
              ))}
              {current.total > current.items.length && (
                <li className="px-4 py-3 text-xs text-[#6B778C]">
                  Menampilkan {current.items.length} dari {current.total}. Persempit
                  dengan pencarian.
                </li>
              )}
            </ul>
          )}
        </div>

        <div className={`${PANEL} p-4 lg:sticky lg:top-4`}>
          {selected ? (
            <ItemDetail item={selected} copied={copied === selected.no} onCopy={copyNo} />
          ) : (
            <p className="py-10 text-center text-sm text-[#6B778C]">
              Pilih salah satu pekerjaan di daftar untuk lihat detailnya.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function ItemDetail({
  item,
  copied,
  onCopy,
}: {
  item: MyWorkItem;
  copied: boolean;
  onCopy: (no: string) => void;
}) {
  const href = itemHref(item.module, item.no);
  return (
    <div>
      <p className="text-xs text-[#6B778C]">{item.title}</p>
      <p className="text-lg font-bold text-[#172B4D]">{item.no}</p>
      <dl className="mt-3 space-y-2">
        {item.meta.map((m) => (
          <div key={m.label} className="flex gap-3">
            <dt className="w-28 shrink-0 text-xs text-[#6B778C]">{m.label}</dt>
            <dd className="text-[13px] text-[#172B4D]">{m.value}</dd>
          </div>
        ))}
      </dl>
      {item.items && (
        <div className="mt-4">
          <p className="mb-1.5 text-xs font-semibold text-[#6B778C]">
            Item yang diganti ({item.items.length})
          </p>
          {item.items.length === 0 ? (
            <p className="text-xs text-[#6B778C]">Tidak ada item.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-[#DFE1E6]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F8F9] text-[#6B778C]">
                  <tr>
                    <th className="px-2.5 py-1.5 font-semibold">Item</th>
                    <th className="px-2 py-1.5 text-right font-semibold">Retur</th>
                    <th className="px-2 py-1.5 text-right font-semibold">Pickup</th>
                    <th className="px-2 py-1.5 text-right font-semibold">Sisa</th>
                  </tr>
                </thead>
                <tbody>
                  {item.items.map((it, i) => (
                    <tr key={i} className="border-t border-[#F1F2F4] align-top">
                      <td className="px-2.5 py-1.5">
                        <span className="block font-semibold text-[#172B4D]">{it.nama}</span>
                        <span className="block text-[#6B778C]">
                          {[it.kategori, it.remark].filter(Boolean).join(" · ")}
                        </span>
                      </td>
                      <td className="px-2 py-1.5 text-right tabular-nums">{it.pcs}</td>
                      <td className="px-2 py-1.5 text-right tabular-nums">{it.pickupPcs}</td>
                      <td
                        className={`px-2 py-1.5 text-right font-bold tabular-nums ${
                          it.sisaPcs > 0 ? "text-amber-700" : "text-emerald-700"
                        }`}
                      >
                        {it.sisaPcs}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {href && (
          <Link
            href={href}
            className="rounded-lg bg-[#0052CC] px-3 py-2 text-sm font-semibold text-white hover:bg-[#0747A6]"
          >
            Buka modul
          </Link>
        )}
        <button
          type="button"
          onClick={() => onCopy(item.no)}
          className="rounded-lg border border-[#DFE1E6] px-3 py-2 text-sm font-semibold text-[#172B4D] hover:bg-[#F7F8F9]"
        >
          {copied ? "Tersalin" : "Salin nomor"}
        </button>
      </div>
    </div>
  );
}

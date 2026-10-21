"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
} from "react";
import {
  disableMesinAction,
  getMesinListAction,
  getMesinMetaAction,
  saveMesinAction,
} from "@/app/(app)/master/mesin-produksi/actions";
import type {
  MesinExtraField,
  MesinMeta,
  MesinRow,
  MesinTypeKey,
  UomOption,
} from "@/services/master-mesin-produksi-service";
import {
  CogIcon,
  DiscIcon,
  DropletIcon,
  FlaskIcon,
  HammerIcon,
  KeyIcon,
  LayersIcon,
  Loader2Icon,
  PackageIcon,
  PlusIcon,
  RotateCcwIcon,
  TagIcon,
  TrashIcon,
  WrenchIcon,
  X,
} from "@/components/dashboard/icons";

const BORDER = "#E2E6EA";
const PRIMARY = "#1E6FD9";

type IconType = ComponentType<{ className?: string }>;

const TYPE_STYLE: Record<MesinTypeKey, { icon: IconType; color: string }> = {
  broker: { icon: LayersIcon, color: "#0F8A6E" },
  crusher: { icon: HammerIcon, color: "#C2410C" },
  gilingan: { icon: DiscIcon, color: "#7B3FC4" },
  "hot-stamping": { icon: TagIcon, color: "#B91C1C" },
  inject: { icon: CogIcon, color: "#1E6FD9" },
  mixer: { icon: FlaskIcon, color: "#0E7490" },
  packing: { icon: PackageIcon, color: "#A16207" },
  "pasang-kunci": { icon: KeyIcon, color: "#4D7C0F" },
  spanner: { icon: WrenchIcon, color: "#475569" },
  washing: { icon: DropletIcon, color: "#0369A1" },
};

const EXTRA_LABEL: Record<MesinExtraField, string> = {
  shortWeightPS: "Short Weight PS",
  klemLebar: "Klem Lebar",
  klemTinggi: "Klem Tinggi",
};

type StatusFilter = "all" | "active" | "inactive";

function fmtNum(n: number | null): string {
  if (n == null) return "-";
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(n);
}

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

export function MesinProduksiWorkspace({
  canCreate,
  canUpdate,
  canDelete,
}: {
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const [meta, setMeta] = useState<MesinMeta | null>(null);
  const [metaError, setMetaError] = useState<string | null>(null);
  const [active, setActive] = useState<MesinTypeKey>("broker");
  const [rowsByType, setRowsByType] = useState<
    Partial<Record<MesinTypeKey, MesinRow[]>>
  >({});
  const [loading, setLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [dialog, setDialog] = useState<
    { mode: "create" } | { mode: "edit"; row: MesinRow } | null
  >(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const refreshMeta = useCallback(async () => {
    const res = await getMesinMetaAction();
    if (res.ok) {
      setMeta(res.meta);
      setMetaError(null);
    } else {
      setMetaError(res.error);
    }
  }, []);

  const loadType = useCallback(async (type: MesinTypeKey) => {
    setLoading(true);
    setListError(null);
    const res = await getMesinListAction(type);
    setLoading(false);
    if (res.ok) setRowsByType((p) => ({ ...p, [type]: res.rows }));
    else setListError(res.error);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await getMesinMetaAction();
      if (cancelled) return;
      if (res.ok) setMeta(res.meta);
      else setMetaError(res.error);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      setListError(null);
      const res = await getMesinListAction(active);
      if (cancelled) return;
      setLoading(false);
      if (res.ok) setRowsByType((p) => ({ ...p, [active]: res.rows }));
      else setListError(res.error);
    })();
    return () => {
      cancelled = true;
    };
  }, [active]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const typeInfo = meta?.types.find((t) => t.key === active);
  const style = TYPE_STYLE[active];
  const extraFields = typeInfo?.extraFields ?? [];
  const rows = rowsByType[active];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (rows ?? []).filter((r) => {
      if (status === "active" && !r.enable) return false;
      if (status === "inactive" && r.enable) return false;
      return !q || r.namaMesin.toLowerCase().includes(q);
    });
  }, [rows, search, status]);

  const totals = useMemo(() => {
    const all = meta?.summary ?? [];
    return {
      total: all.reduce((s, x) => s + x.total, 0),
      aktif: all.reduce((s, x) => s + x.aktif, 0),
    };
  }, [meta]);

  function selectType(k: MesinTypeKey) {
    setActive(k);
    setSearch("");
    setStatus("all");
    setConfirmId(null);
    setActionError(null);
  }

  async function disable(row: MesinRow) {
    if (busyId != null) return;
    setBusyId(row.idMesin);
    setActionError(null);
    const res = await disableMesinAction(active, row.idMesin);
    setBusyId(null);
    setConfirmId(null);
    if (res.ok) {
      setToast(`${row.namaMesin} dinonaktifkan`);
      await Promise.all([loadType(active), refreshMeta()]);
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
            <CogIcon className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-[17px] font-extrabold leading-tight text-[#1A1D23]">
              Master Mesin Produksi
            </h1>
            <p className="text-[12px] text-gray-500">
              Kelola mesin untuk semua proses produksi dalam satu halaman
            </p>
          </div>
        </div>
        {meta && (
          <div className="flex items-center gap-2 text-[12px]">
            <span className="rounded-full bg-gray-100 px-3 py-1 font-semibold text-gray-600">
              {meta.types.length} jenis mesin
            </span>
            <span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">
              {totals.aktif} aktif
            </span>
            <span className="rounded-full bg-gray-100 px-3 py-1 font-semibold text-gray-600">
              {totals.total} total
            </span>
          </div>
        )}
      </div>

      {metaError ? (
        <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {metaError}{" "}
          <button
            type="button"
            onClick={() => void refreshMeta()}
            className="ml-2 font-bold underline"
          >
            Coba lagi
          </button>
        </div>
      ) : !meta ? (
        <div className="flex flex-1 items-center justify-center gap-2 text-sm text-gray-400">
          <Loader2Icon className="h-4 w-4 animate-spin" /> Memuat…
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-3 p-3 lg:flex-row lg:gap-4 lg:p-4">
          {/* Pilihan jenis mesin */}
          <nav
            aria-label="Jenis mesin"
            className="flex shrink-0 gap-2 overflow-x-auto pb-1 lg:w-[250px] lg:flex-col lg:overflow-y-auto lg:overflow-x-visible lg:pb-0"
          >
            {meta.types.map((t) => {
              const st = TYPE_STYLE[t.key];
              const sum = meta.summary.find((s) => s.key === t.key);
              const isActive = t.key === active;
              const Icon = st.icon;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => selectType(t.key)}
                  aria-current={isActive ? "page" : undefined}
                  className="group flex shrink-0 items-center gap-3 rounded-xl border bg-white px-3 py-2.5 text-left transition hover:shadow-sm lg:w-full"
                  style={{
                    borderColor: isActive ? st.color : BORDER,
                    boxShadow: isActive ? `inset 3px 0 0 ${st.color}` : undefined,
                    backgroundColor: isActive ? `${st.color}0F` : "#fff",
                  }}
                >
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg"
                    style={{ backgroundColor: `${st.color}1A`, color: st.color }}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <span className="min-w-0">
                    <span
                      className="block whitespace-nowrap text-[13.5px] font-bold"
                      style={{ color: isActive ? st.color : "#1A1D23" }}
                    >
                      {t.label}
                    </span>
                    <span className="block whitespace-nowrap text-[11px] text-gray-500">
                      {sum ? `${sum.aktif} aktif · ${sum.total} mesin` : "—"}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Daftar mesin */}
          <section
            className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border bg-white shadow-sm"
            style={{ borderColor: BORDER }}
          >
            <div
              className="h-1 shrink-0"
              style={{ backgroundColor: style.color }}
              aria-hidden
            />
            <div className="flex flex-wrap items-center gap-2 px-4 py-3">
              <div className="mr-auto min-w-0">
                <p className="text-[15px] font-extrabold text-[#1A1D23]">
                  Mesin {typeInfo?.label}
                </p>
                <p className="text-[11.5px] text-gray-500">
                  {filtered.length} dari {rows?.length ?? 0} mesin
                </p>
              </div>

              <div className="relative">
                <SearchGlyph className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama mesin..."
                  className="h-9 w-[200px] rounded-[10px] border bg-[#F8F9FB] pl-9 pr-3 text-sm outline-none focus:border-blue-500"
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
                    ["inactive", "Nonaktif"],
                  ] as const
                ).map(([v, label]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setStatus(v)}
                    className="rounded-lg px-3 py-1.5 transition"
                    style={{
                      backgroundColor: status === v ? "#fff" : "transparent",
                      color: status === v ? style.color : "#6B7280",
                      boxShadow: status === v ? "0 1px 2px rgba(0,0,0,.08)" : undefined,
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  void loadType(active);
                  void refreshMeta();
                }}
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
                  style={{ backgroundColor: style.color }}
                >
                  <PlusIcon className="h-4 w-4" /> Tambah Mesin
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
                    onClick={() => void loadType(active)}
                    className="rounded-full bg-blue-600 px-4 py-1.5 text-xs text-white"
                  >
                    Coba lagi
                  </button>
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex h-40 flex-col items-center justify-center gap-1 text-center text-[13.5px] text-gray-500">
                  {(rows?.length ?? 0) === 0
                    ? "Belum ada mesin untuk jenis ini."
                    : "Tidak ada mesin yang cocok dengan filter."}
                </div>
              ) : (
                <table className="w-full min-w-[560px] text-[13px]">
                  <thead className="sticky top-0 z-10 bg-gray-50 text-[11px] uppercase tracking-wide text-gray-400">
                    <tr>
                      <th className="w-16 px-4 py-2.5 text-left font-semibold">ID</th>
                      <th className="px-2 py-2.5 text-left font-semibold">Nama Mesin</th>
                      <th className="px-2 py-2.5 text-right font-semibold">Kapasitas</th>
                      {extraFields.map((f) => (
                        <th key={f} className="px-2 py-2.5 text-right font-semibold">
                          {EXTRA_LABEL[f]}
                        </th>
                      ))}
                      <th className="px-2 py-2.5 text-center font-semibold">Status</th>
                      {(canUpdate || canDelete) && (
                        <th className="w-24 px-3 py-2.5" />
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((r) => {
                      const confirming = confirmId === r.idMesin;
                      return (
                        <tr
                          key={r.idMesin}
                          className="border-t transition hover:bg-gray-50/70"
                          style={{
                            borderColor: BORDER,
                            opacity: r.enable ? 1 : 0.6,
                          }}
                        >
                          <td className="px-4 py-2.5 font-mono text-[12px] text-gray-400">
                            {r.idMesin}
                          </td>
                          <td className="px-2 py-2.5 font-bold text-[#1A1D23]">
                            {r.namaMesin}
                          </td>
                          <td className="px-2 py-2.5 text-right">
                            {r.kapasitas == null ? (
                              <span className="text-gray-300">-</span>
                            ) : (
                              <>
                                <span className="font-semibold">{fmtNum(r.kapasitas)}</span>{" "}
                                <span className="text-[11.5px] text-gray-400">
                                  {r.namaUOM}
                                </span>
                              </>
                            )}
                          </td>
                          {extraFields.map((f) => (
                            <td key={f} className="px-2 py-2.5 text-right text-[#374151]">
                              {fmtNum(r[f])}
                            </td>
                          ))}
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
                              {r.enable ? "Aktif" : "Nonaktif"}
                            </span>
                          </td>
                          {(canUpdate || canDelete) && (
                            <td className="px-3 py-2.5">
                              <div className="flex items-center justify-end gap-0.5">
                                {confirming ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => void disable(r)}
                                      disabled={busyId === r.idMesin}
                                      className="rounded bg-red-600 px-2 py-1 text-[10.5px] font-bold text-white disabled:opacity-60"
                                    >
                                      {busyId === r.idMesin ? "…" : "Nonaktifkan?"}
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
                                        aria-label={`Ubah ${r.namaMesin}`}
                                      >
                                        <PencilIcon className="h-4 w-4" />
                                      </button>
                                    )}
                                    {canDelete && r.enable && (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmId(r.idMesin)}
                                        className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                                        title="Nonaktifkan"
                                        aria-label={`Nonaktifkan ${r.namaMesin}`}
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
      )}

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#1A1D23] px-4 py-2 text-[13px] font-semibold text-white shadow-lg">
          {toast}
        </div>
      )}

      {dialog && meta && (
        <MesinFormDialog
          type={active}
          typeLabel={typeInfo?.label ?? ""}
          color={style.color}
          extraFields={extraFields}
          uom={meta.uom}
          row={dialog.mode === "edit" ? dialog.row : null}
          onClose={() => setDialog(null)}
          onSaved={async (msg) => {
            setDialog(null);
            setToast(msg);
            await Promise.all([loadType(active), refreshMeta()]);
          }}
        />
      )}
    </div>
  );
}

function MesinFormDialog({
  type,
  typeLabel,
  color,
  extraFields,
  uom,
  row,
  onClose,
  onSaved,
}: {
  type: MesinTypeKey;
  typeLabel: string;
  color: string;
  extraFields: MesinExtraField[];
  uom: UomOption[];
  row: MesinRow | null;
  onClose: () => void;
  onSaved: (message: string) => void | Promise<void>;
}) {
  const edit = row != null;
  const [nama, setNama] = useState(row?.namaMesin ?? "");
  const [kapasitas, setKapasitas] = useState(row?.kapasitas != null ? String(row.kapasitas) : "");
  const [idUOM, setIdUOM] = useState<string>(row?.idUOM != null ? String(row.idUOM) : "");
  const [extra, setExtra] = useState<Record<MesinExtraField, string>>({
    shortWeightPS: row?.shortWeightPS != null ? String(row.shortWeightPS) : "",
    klemLebar: row?.klemLebar != null ? String(row.klemLebar) : "",
    klemTinggi: row?.klemTinggi != null ? String(row.klemTinggi) : "",
  });
  const [enable, setEnable] = useState(row?.enable ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (saving) return;
    if (!nama.trim()) return setError("Nama mesin wajib diisi");
    if (!kapasitas.trim()) return setError("Kapasitas wajib diisi");
    if (!idUOM) return setError("UOM wajib dipilih");
    setSaving(true);
    setError(null);
    const res = await saveMesinAction(type, row?.idMesin ?? null, {
      namaMesin: nama.trim(),
      kapasitas,
      idUOM: Number(idUOM),
      ...(extraFields.length > 0 ? extra : {}),
      enable,
    });
    setSaving(false);
    if (res.ok) await onSaved(edit ? "Perubahan disimpan" : "Mesin ditambahkan");
    else setError(res.error);
  }

  const inputCls =
    "h-11 w-full rounded-xl border px-3 text-sm outline-none focus:ring-2 focus:ring-blue-100";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="flex max-h-[92vh] w-full max-w-[460px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="h-1.5" style={{ backgroundColor: color }} aria-hidden />
        <div className="flex items-start justify-between px-5 pb-1 pt-4">
          <div>
            <p className="text-[17px] font-extrabold text-[#1A1D23]">
              {edit ? "Ubah Mesin" : "Tambah Mesin"} {typeLabel}
            </p>
            <p className="text-[11.5px] text-gray-500">
              {edit ? `ID ${row.idMesin}` : "ID dibuat otomatis saat disimpan"}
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
            <span className="mb-1 block text-xs font-medium text-gray-600">Nama Mesin</span>
            <input
              value={nama}
              maxLength={50}
              onChange={(e) => setNama(e.target.value)}
              autoFocus
              className={inputCls}
              style={{ borderColor: BORDER }}
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-gray-600">Kapasitas</span>
              <input
                inputMode="decimal"
                value={kapasitas}
                onChange={(e) => setKapasitas(e.target.value)}
                className={inputCls}
                style={{ borderColor: BORDER }}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-gray-600">UOM</span>
              <select
                value={idUOM}
                onChange={(e) => setIdUOM(e.target.value)}
                className={`${inputCls} bg-white`}
                style={{ borderColor: BORDER }}
              >
                <option value="">Pilih UOM</option>
                {uom.map((u) => (
                  <option key={u.idUOM} value={u.idUOM}>
                    {u.namaUOM}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {extraFields.length > 0 && (
            <div className="grid grid-cols-3 gap-3">
              {extraFields.map((f) => (
                <label key={f} className="block">
                  <span className="mb-1 block text-xs font-medium text-gray-600">
                    {EXTRA_LABEL[f]}
                  </span>
                  <input
                    inputMode="decimal"
                    value={extra[f]}
                    onChange={(e) => setExtra((p) => ({ ...p, [f]: e.target.value }))}
                    className={inputCls}
                    style={{ borderColor: BORDER }}
                  />
                </label>
              ))}
            </div>
          )}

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
                Mesin aktif
              </span>
              <span className="block text-[11px] text-gray-500">
                Mesin nonaktif tidak muncul di pilihan produksi
              </span>
            </span>
            <span
              className="relative h-6 w-11 shrink-0 rounded-full transition"
              style={{ backgroundColor: enable ? color : "#D1D5DB" }}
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
            style={{ backgroundColor: color }}
          >
            {saving && <Loader2Icon className="h-4 w-4 animate-spin" />}
            {edit ? "Simpan Perubahan" : "Simpan"}
          </button>
        </div>
      </div>
    </div>
  );
}

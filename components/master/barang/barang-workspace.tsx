"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
} from "react";
import {
  disableBarangAction,
  getBarangListAction,
  getBarangMetaAction,
  saveBarangAction,
} from "@/app/(app)/master/barang/actions";
import type {
  BarangFieldInfo,
  BarangMeta,
  BarangRow,
  BarangTypeKey,
} from "@/services/master-barang-service";
import {
  ArchiveIcon,
  BoxIcon,
  DiscIcon,
  DropletIcon,
  FlaskIcon,
  FurnitureIcon,
  GrainIcon,
  HammerIcon,
  LayersIcon,
  Loader2Icon,
  PackageIcon,
  PlusIcon,
  RotateCcwIcon,
  ShoppingCartIcon,
  TrashIcon,
  X,
} from "@/components/dashboard/icons";

const BORDER = "#E2E6EA";
const PRIMARY = "#1E6FD9";

type IconType = ComponentType<{ className?: string }>;

const TYPE_STYLE: Record<BarangTypeKey, { icon: IconType; color: string }> = {
  "bahan-baku": { icon: GrainIcon, color: "#4D7C0F" },
  "barang-jadi": { icon: PackageIcon, color: "#1E6FD9" },
  "barang-dagang": { icon: ShoppingCartIcon, color: "#A16207" },
  bonggolan: { icon: ArchiveIcon, color: "#C2410C" },
  broker: { icon: LayersIcon, color: "#0F8A6E" },
  "cabinet-wip": { icon: FurnitureIcon, color: "#7B3FC4" },
  "cabinet-material": { icon: BoxIcon, color: "#B91C1C" },
  crusher: { icon: HammerIcon, color: "#9A3412" },
  gilingan: { icon: DiscIcon, color: "#6D28D9" },
  mixer: { icon: FlaskIcon, color: "#0E7490" },
  washing: { icon: DropletIcon, color: "#0369A1" },
};

type StatusFilter = "all" | "active" | "inactive" | "discontinue";
type Draft = Record<string, string | boolean>;

function fmtNum(n: unknown, digits = 2): string {
  if (typeof n !== "number") return "-";
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: digits }).format(n);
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

function renderCell(field: BarangFieldInfo, row: BarangRow) {
  const v = row[field.key];
  switch (field.kind) {
    case "bool":
      return v ? (
        <span className="text-[11px] font-bold text-emerald-700">Ya</span>
      ) : (
        <span className="text-gray-300">-</span>
      );
    case "select": {
      const label = row[`${field.key}Label`];
      return label ? String(label) : <span className="text-gray-300">-</span>;
    }
    case "decimal":
      return fmtNum(v, 4);
    case "int":
      return fmtNum(v, 0);
    default:
      return v ? (
        <span className="font-mono text-[12px]">{String(v)}</span>
      ) : (
        <span className="text-gray-300">-</span>
      );
  }
}

export function BarangWorkspace({
  canCreate,
  canUpdate,
  canDelete,
}: {
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const [meta, setMeta] = useState<BarangMeta | null>(null);
  const [metaError, setMetaError] = useState<string | null>(null);
  const [active, setActive] = useState<BarangTypeKey>("bahan-baku");
  const [rowsByType, setRowsByType] = useState<
    Partial<Record<BarangTypeKey, BarangRow[]>>
  >({});
  const [loading, setLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("active");
  const [dialog, setDialog] = useState<
    { mode: "create" } | { mode: "edit"; row: BarangRow } | null
  >(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const refreshMeta = useCallback(async () => {
    const res = await getBarangMetaAction();
    if (res.ok) {
      setMeta(res.meta);
      setMetaError(null);
    } else {
      setMetaError(res.error);
    }
  }, []);

  const loadType = useCallback(async (type: BarangTypeKey) => {
    setLoading(true);
    setListError(null);
    const res = await getBarangListAction(type);
    setLoading(false);
    if (res.ok) setRowsByType((p) => ({ ...p, [type]: res.rows }));
    else setListError(res.error);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await getBarangMetaAction();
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
      const res = await getBarangListAction(active);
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
  const listFields = useMemo(
    () => (typeInfo?.fields ?? []).filter((f) => f.list),
    [typeInfo],
  );
  const rows = rowsByType[active];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (rows ?? []).filter((r) => {
      if (status === "active" && !r.enable) return false;
      if (status === "inactive" && r.enable) return false;
      if (status === "discontinue" && !r.isDiscontinue) return false;
      if (!q) return true;
      return (
        r.nama.toLowerCase().includes(q) ||
        String(r.itemCode ?? "").toLowerCase().includes(q)
      );
    });
  }, [rows, search, status]);

  const totals = useMemo(() => {
    const all = meta?.summary ?? [];
    return {
      total: all.reduce((s, x) => s + x.total, 0),
      aktif: all.reduce((s, x) => s + x.aktif, 0),
    };
  }, [meta]);

  function selectType(k: BarangTypeKey) {
    setActive(k);
    setSearch("");
    setStatus("active");
    setConfirmId(null);
    setActionError(null);
  }

  async function disable(row: BarangRow) {
    if (busyId != null) return;
    setBusyId(row.id);
    setActionError(null);
    const res = await disableBarangAction(active, row.id);
    setBusyId(null);
    setConfirmId(null);
    if (res.ok) {
      setToast(`${row.nama} dinonaktifkan`);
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
            <BoxIcon className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-[17px] font-extrabold leading-tight text-[#1A1D23]">
              Master Barang
            </h1>
            <p className="text-[12px] text-gray-500">
              Kelola master bahan, barang jadi, dan item produksi dalam satu halaman
            </p>
          </div>
        </div>
        {meta && (
          <div className="flex items-center gap-2 text-[12px]">
            <span className="rounded-full bg-gray-100 px-3 py-1 font-semibold text-gray-600">
              {meta.types.length} jenis master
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
          {/* Pilihan jenis master */}
          <nav
            aria-label="Jenis master barang"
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
                      {sum ? `${sum.aktif} aktif · ${sum.total} data` : "—"}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Daftar data */}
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
                  {typeInfo?.label}
                </p>
                <p className="text-[11.5px] text-gray-500">
                  {filtered.length} dari {rows?.length ?? 0} data
                </p>
              </div>

              <div className="relative">
                <SearchGlyph className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama / item code..."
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
                    ["inactive", "Nonaktif"],
                    ["discontinue", "Discontinue"],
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
                  <PlusIcon className="h-4 w-4" /> Tambah {typeInfo?.label}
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
                    ? "Belum ada data untuk jenis ini."
                    : "Tidak ada data yang cocok dengan filter."}
                </div>
              ) : (
                <table className="w-full min-w-[640px] text-[13px]">
                  <thead className="sticky top-0 z-10 bg-gray-50 text-[11px] uppercase tracking-wide text-gray-400">
                    <tr>
                      <th className="w-16 px-4 py-2.5 text-left font-semibold">ID</th>
                      <th className="px-2 py-2.5 text-left font-semibold">
                        {typeInfo?.nameLabel}
                      </th>
                      {listFields.map((f) => (
                        <th
                          key={f.key}
                          className={`px-2 py-2.5 font-semibold ${
                            f.kind === "decimal" || f.kind === "int"
                              ? "text-right"
                              : f.kind === "bool"
                                ? "text-center"
                                : "text-left"
                          }`}
                        >
                          {f.label}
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
                      const confirming = confirmId === r.id;
                      return (
                        <tr
                          key={r.id}
                          className="border-t transition hover:bg-gray-50/70"
                          style={{ borderColor: BORDER, opacity: r.enable ? 1 : 0.6 }}
                        >
                          <td className="px-4 py-2.5 font-mono text-[12px] text-gray-400">
                            {r.id}
                          </td>
                          <td className="px-2 py-2.5 font-bold text-[#1A1D23]">
                            {r.nama}
                          </td>
                          {listFields.map((f) => (
                            <td
                              key={f.key}
                              className={`px-2 py-2.5 text-[#374151] ${
                                f.kind === "decimal" || f.kind === "int"
                                  ? "text-right"
                                  : f.kind === "bool"
                                    ? "text-center"
                                    : ""
                              }`}
                            >
                              {renderCell(f, r)}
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
                                      disabled={busyId === r.id}
                                      className="rounded bg-red-600 px-2 py-1 text-[10.5px] font-bold text-white disabled:opacity-60"
                                    >
                                      {busyId === r.id ? "…" : "Nonaktifkan?"}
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
                                        aria-label={`Ubah ${r.nama}`}
                                      >
                                        <PencilIcon className="h-4 w-4" />
                                      </button>
                                    )}
                                    {canDelete && r.enable && (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmId(r.id)}
                                        className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                                        title="Nonaktifkan"
                                        aria-label={`Nonaktifkan ${r.nama}`}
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

      {dialog && meta && typeInfo && (
        <BarangFormDialog
          key={`${active}-${dialog.mode === "edit" ? dialog.row.id : "new"}`}
          type={active}
          typeLabel={typeInfo.label}
          nameLabel={typeInfo.nameLabel}
          fields={typeInfo.fields}
          options={meta.options}
          color={style.color}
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

function initialDraft(fields: BarangFieldInfo[], row: BarangRow | null): Draft {
  const d: Draft = {};
  for (const f of fields) {
    const v = row?.[f.key];
    if (f.kind === "bool") d[f.key] = row ? !!v : !!f.default;
    else if (f.kind === "select") d[f.key] = v != null ? String(v) : "";
    else if (f.kind === "text") d[f.key] = v != null ? String(v) : "";
    else d[f.key] = row ? (v != null ? String(v) : "") : "";
  }
  return d;
}

function BarangFormDialog({
  type,
  typeLabel,
  nameLabel,
  fields,
  options,
  color,
  row,
  onClose,
  onSaved,
}: {
  type: BarangTypeKey;
  typeLabel: string;
  nameLabel: string;
  fields: BarangFieldInfo[];
  options: BarangMeta["options"];
  color: string;
  row: BarangRow | null;
  onClose: () => void;
  onSaved: (message: string) => void | Promise<void>;
}) {
  const edit = row != null;
  const [nama, setNama] = useState(row?.nama ?? "");
  const [draft, setDraft] = useState<Draft>(() => initialDraft(fields, row));
  const [enable, setEnable] = useState(row?.enable ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scalarFields = fields.filter((f) => f.kind !== "bool");
  const boolFields = fields.filter((f) => f.kind === "bool");

  function setField(f: BarangFieldInfo, value: string | boolean) {
    setDraft((p) => {
      const next = { ...p, [f.key]: value };
      // Select anak (mis. Sub Tipe) di-reset saat induknya (Tipe BJ) berubah.
      for (const c of fields) if (c.dependsOn === f.key) next[c.key] = "";
      return next;
    });
  }

  function optionsFor(f: BarangFieldInfo) {
    const all = f.source ? options[f.source] : [];
    if (!f.dependsOn) return all;
    const parent = draft[f.dependsOn];
    return parent ? all.filter((o) => String(o.parentId) === parent) : [];
  }

  async function submit() {
    if (saving) return;
    if (!nama.trim()) return setError(`${nameLabel} wajib diisi`);
    for (const f of fields) {
      if (f.required && f.kind !== "bool" && !String(draft[f.key]).trim()) {
        return setError(`${f.label} wajib ${f.kind === "select" ? "dipilih" : "diisi"}`);
      }
    }
    setSaving(true);
    setError(null);
    const res = await saveBarangAction(type, row?.id ?? null, {
      nama: nama.trim(),
      enable,
      ...draft,
    });
    setSaving(false);
    if (res.ok) await onSaved(edit ? "Perubahan disimpan" : "Data ditambahkan");
    else setError(res.error);
  }

  const inputCls =
    "h-11 w-full rounded-xl border px-3 text-sm outline-none focus:ring-2 focus:ring-blue-100";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="flex max-h-[92vh] w-full max-w-[520px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="h-1.5" style={{ backgroundColor: color }} aria-hidden />
        <div className="flex items-start justify-between px-5 pb-1 pt-4">
          <div>
            <p className="text-[17px] font-extrabold text-[#1A1D23]">
              {edit ? "Ubah" : "Tambah"} {typeLabel}
            </p>
            <p className="text-[11.5px] text-gray-500">
              {edit ? `ID ${row.id}` : "ID dibuat otomatis saat disimpan"}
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
            <span className="mb-1 block text-xs font-medium text-gray-600">{nameLabel}</span>
            <input
              value={nama}
              maxLength={200}
              onChange={(e) => setNama(e.target.value)}
              autoFocus
              className={inputCls}
              style={{ borderColor: BORDER }}
            />
          </label>

          {scalarFields.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {scalarFields.map((f) => (
                <label
                  key={f.key}
                  className={`block ${f.key === "itemCode" ? "sm:col-span-2" : ""}`}
                >
                  <span className="mb-1 block text-xs font-medium text-gray-600">
                    {f.label}
                    {f.required && <span className="text-red-500"> *</span>}
                  </span>
                  {f.kind === "select" ? (
                    <select
                      value={String(draft[f.key])}
                      onChange={(e) => setField(f, e.target.value)}
                      disabled={!!f.dependsOn && !draft[f.dependsOn]}
                      className={`${inputCls} bg-white disabled:bg-gray-50 disabled:text-gray-400`}
                      style={{ borderColor: BORDER }}
                    >
                      <option value="">
                        {f.dependsOn && !draft[f.dependsOn]
                          ? "Pilih tipe dulu"
                          : `Pilih ${f.label}`}
                      </option>
                      {optionsFor(f).map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      value={String(draft[f.key])}
                      onChange={(e) => setField(f, e.target.value)}
                      maxLength={f.maxLength}
                      inputMode={
                        f.kind === "decimal" ? "decimal" : f.kind === "int" ? "numeric" : undefined
                      }
                      className={inputCls}
                      style={{ borderColor: BORDER }}
                    />
                  )}
                </label>
              ))}
            </div>
          )}

          {boolFields.length > 0 && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {boolFields.map((f) => (
                <label
                  key={f.key}
                  className="flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-[13px] font-semibold text-[#1A1D23]"
                  style={{ borderColor: BORDER }}
                >
                  <input
                    type="checkbox"
                    checked={!!draft[f.key]}
                    onChange={(e) => setField(f, e.target.checked)}
                    className="h-4 w-4"
                    style={{ accentColor: color }}
                  />
                  {f.key === "isDiscontinue" ? (
                    <span>
                      {f.label}
                      <span className="block text-[11px] font-normal text-gray-500">
                        Tidak bisa dibuat label/stok baru; stok lama tetap dipakai
                      </span>
                    </span>
                  ) : (
                    f.label
                  )}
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
                Data aktif
              </span>
              <span className="block text-[11px] text-gray-500">
                Data nonaktif tidak muncul di pilihan transaksi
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

import { readFile } from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { AUTH_TOKEN_COOKIE } from "@/services/auth-service";
import { fetchPbbLaporan, type PbbLaporanRow } from "@/services/penerimaan-bahan-baku-service";

export const runtime = "nodejs";

const PAGE_W = 595;
const PAGE_H = 842;
const FS = 8;
const ROW_H = 16;
const HEAD_H = 32;
const TOP_LIMIT = 800;
// Kolom: No | Jenis | NoSak | Hasil Timbang | Kondisi | Persen | Tolak (Jumlah Sak | Alasan)
const COLS = [10, 32, 218, 263, 324, 372, 412, 487, 562];

function fmtDate(v: string | null): string {
  if (!v) return "";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v);
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return v;
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
}

function fmtNum(n: number): string {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(n);
}

function fmtWeight(n: number): string {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Math.trunc(n));
}

function json(message: string, status: number) {
  return new Response(JSON.stringify({ message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function buildPdf(rows: PbbLaporanRow[]): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const logoBytes = await readFile(path.join(process.cwd(), "public", "logo-panen.png"));
  const logo = await doc.embedPng(logoBytes);
  const ink = rgb(0, 0, 0);

  const first = rows[0];
  const supplier = first?.namaSupplier ?? "";
  const plat = first?.noPlat ?? "";
  const tanggal = fmtDate(first?.dateCreate ?? null);

  // y dihitung dari atas halaman (seperti di dokumen contoh), dikonversi saat menggambar.
  const Y = (top: number) => PAGE_H - top;
  const text = (page: PDFPage, s: string, x: number, topCenter: number, f: PDFFont = font) =>
    page.drawText(s, { x, y: Y(topCenter) - FS * 0.35, size: FS, font: f, color: ink });
  const centered = (page: PDFPage, s: string, x1: number, x2: number, topCenter: number, f: PDFFont = font) =>
    text(page, s, (x1 + x2) / 2 - f.widthOfTextAtSize(s, FS) / 2, topCenter, f);
  const hline = (page: PDFPage, x1: number, x2: number, top: number) =>
    page.drawLine({ start: { x: x1, y: Y(top) }, end: { x: x2, y: Y(top) }, thickness: 0.6, color: ink });
  const vline = (page: PDFPage, x: number, t1: number, t2: number) =>
    page.drawLine({ start: { x, y: Y(t1) }, end: { x, y: Y(t2) }, thickness: 0.6, color: ink });

  function drawHeader(page: PDFPage, firstPage: boolean): number {
    let tableTop: number;
    if (firstPage) {
      page.drawImage(logo, { x: 11, y: Y(63), width: 52, height: 52 });
      centered(page, "Form Penerimaan Bahan Baku", 0, PAGE_W, 25, bold);
      text(page, "Tanggal Terima", 11, 81);
      text(page, ":", 83, 81);
      text(page, tanggal, 91, 81);
      text(page, "Kode Supplier", 336, 81);
      text(page, ":", 424, 81);
      text(page, supplier, 429, 81);
      text(page, "No. Plat Kendaraan", 336, 96);
      text(page, ":", 424, 96);
      text(page, plat, 429, 96);
      tableTop = 103;
    } else {
      tableTop = 30;
    }
    const mid = tableTop + HEAD_H / 2;
    const bottom = tableTop + HEAD_H;
    hline(page, COLS[0], COLS[8], tableTop);
    hline(page, COLS[6], COLS[8], mid);
    hline(page, COLS[0], COLS[8], bottom);
    COLS.forEach((x, i) => vline(page, x, i === 7 ? mid : tableTop, bottom));
    const c = tableTop + HEAD_H / 4 + 1;
    centered(page, "No", COLS[0], COLS[1], c);
    centered(page, "Jenis", COLS[1], COLS[2], c);
    centered(page, "NoSak", COLS[2], COLS[3], c);
    centered(page, "Hasil", COLS[3], COLS[4], c);
    centered(page, "Timbang (Kg)", COLS[3], COLS[4], c + 11);
    centered(page, "Kondisi", COLS[4], COLS[5], c);
    centered(page, "Persen", COLS[5], COLS[6], c);
    centered(page, "Tolak", COLS[6], COLS[8], c);
    centered(page, "Jumlah Sak", COLS[6], COLS[7], mid + HEAD_H / 4);
    centered(page, "Alasan", COLS[7], COLS[8], mid + HEAD_H / 4);
    return bottom;
  }

  let page = doc.addPage([PAGE_W, PAGE_H]);
  let top = drawHeader(page, true);

  rows.forEach((r, i) => {
    if (top + ROW_H * 2 > TOP_LIMIT) {
      page = doc.addPage([PAGE_W, PAGE_H]);
      top = drawHeader(page, false);
    }
    const c = top + ROW_H / 2;
    for (const x of COLS) vline(page, x, top, top + ROW_H);
    hline(page, COLS[0], COLS[8], top + ROW_H);
    centered(page, String(i + 1), COLS[0], COLS[1], c);
    text(page, r.jenis ?? "", COLS[1] + 3, c);
    centered(page, String(r.jumlahSak), COLS[2], COLS[3], c);
    centered(page, fmtWeight(r.berat), COLS[3], COLS[4], c);
    centered(page, r.kondisi ?? "", COLS[4], COLS[5], c);
    if (r.tenggelam != null) centered(page, `${fmtNum(r.tenggelam)}%`, COLS[5], COLS[6], c);
    top += ROW_H;
  });

  // Baris total (tanpa garis pemisah antara kolom No dan Jenis)
  const totSak = rows.reduce((s, r) => s + r.jumlahSak, 0);
  const totBerat = rows.reduce((s, r) => s + Math.trunc(r.berat), 0);
  const c = top + ROW_H / 2;
  vline(page, COLS[0], top, top + ROW_H);
  for (const x of COLS.slice(2)) vline(page, x, top, top + ROW_H);
  hline(page, COLS[0], COLS[8], top + ROW_H);
  centered(page, "Total", COLS[0], COLS[2], c, bold);
  centered(page, String(totSak), COLS[2], COLS[3], c, bold);
  centered(page, fmtWeight(totBerat), COLS[3], COLS[4], c, bold);
  top += ROW_H;

  // Tanda tangan
  let sig = top + 118;
  if (sig + 70 > PAGE_H) {
    page = doc.addPage([PAGE_W, PAGE_H]);
    sig = 120;
  }
  text(page, "Penerima,", 32, sig);
  text(page, "Supplier,", 397, sig);
  hline(page, 337, 487, sig + 62);
  text(page, "Ka. Regu Penerima Bahan Baku", 32, sig + 69);

  return doc.save();
}

async function buildSeparatedPdf(groups: PbbLaporanRow[][]): Promise<Uint8Array> {
  const result = await PDFDocument.create();
  const documents = await Promise.all(groups.map((group) => buildPdf(group)));

  for (const bytes of documents) {
    const source = await PDFDocument.load(bytes);
    const pages = await result.copyPages(source, source.getPageIndices());
    pages.forEach((page) => result.addPage(page));
  }

  return result.save();
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ no: string }> },
) {
  const { no: raw } = await params;
  const noPenerimaan = decodeURIComponent(raw);

  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value;
  if (!token) return json("Unauthorized", 401);

  let rows: PbbLaporanRow[];
  try {
    rows = await fetchPbbLaporan(token, noPenerimaan);
  } catch (e) {
    return json(e instanceof Error ? e.message : "Gagal memuat laporan", 502);
  }

  const noBahanBaku = new URL(request.url).searchParams.get("noBahanBaku")?.trim();
  if (noBahanBaku) {
    rows = rows.filter((row) => row.noBahanBaku === noBahanBaku);
  }
  if (rows.length === 0) return json("Belum ada data", 404);

  const grouped = new Map<string, PbbLaporanRow[]>();
  rows.forEach((row) => {
    const group = grouped.get(row.noBahanBaku) ?? [];
    group.push(row);
    grouped.set(row.noBahanBaku, group);
  });
  const groups = noBahanBaku ? [rows] : [...grouped.values()];
  const pdf = await buildSeparatedPdf(groups.filter((group) => group.length > 0));
  const safeName = noPenerimaan.replace(/[^A-Za-z0-9_-]+/g, "-") || "laporan";
  const safeBahanBaku = noBahanBaku?.replace(/[^A-Za-z0-9_-]+/g, "-");
  const filename = safeBahanBaku
    ? `Form-Penerimaan-Bahan-Baku-${safeName}-${safeBahanBaku}.pdf`
    : `Form-Penerimaan-Bahan-Baku-${safeName}.pdf`;
  return new Response(Buffer.from(pdf), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}

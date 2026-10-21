import { cookies } from "next/headers";
import { AUTH_TOKEN_COOKIE } from "@/services/auth-service";
import { getBackendBaseUrl } from "@/services/api";

export const runtime = "nodejs";

function json(message: string, status: number) {
  return new Response(JSON.stringify({ message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/** Laporan Penerimaan Bahan Baku (per pallet) — PDF dibuat di backend, di sini hanya diteruskan. */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ no: string }> },
) {
  const { no: raw } = await params;
  const noPenerimaan = decodeURIComponent(raw);

  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value;
  if (!token) return json("Unauthorized", 401);

  const noBahanBaku = new URL(request.url).searchParams.get("noBahanBaku");
  const qs = noBahanBaku ? `?noBahanBaku=${encodeURIComponent(noBahanBaku)}` : "";

  let res: Response;
  try {
    res = await fetch(
      `${getBackendBaseUrl()}/api/penerimaan-bahan-baku/${encodeURIComponent(noPenerimaan)}/laporan/bahan-baku/pdf${qs}`,
      { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" },
    );
  } catch {
    return json("Tidak dapat terhubung ke server", 502);
  }

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { message?: string } | null;
    return json(body?.message ?? "Gagal membuat laporan", res.status === 404 ? 404 : 502);
  }

  const safeName = noPenerimaan.replace(/[^A-Za-z0-9_-]+/g, "-") || "laporan";
  return new Response(await res.arrayBuffer(), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="Laporan-Penerimaan-Bahan-Baku-${safeName}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}

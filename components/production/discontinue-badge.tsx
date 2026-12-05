"use client";

import { useEffect, useState } from "react";
import { getDiscontinuedItemsAction } from "@/app/(app)/master/barang/discontinue-actions";

/** Kategori input di layar -> jenis di Master Barang. */
const TYPE_BY_KATEGORI: Record<string, string> = {
  bb: "bahan-baku",
  bahanBaku: "bahan-baku",
  washing: "washing",
  broker: "broker",
  crusher: "crusher",
  gilingan: "gilingan",
  bonggolan: "bonggolan",
  mixer: "mixer",
  fwip: "cabinet-wip",
  furnitureWip: "cabinet-wip",
  barangJadi: "barang-jadi",
  material: "cabinet-material",
};

const TTL_MS = 60_000;
let cache: { at: number; keys: Promise<Set<string>> } | null = null;

const keyOf = (type: string, nama: string) => `${type}|${nama.trim().toLowerCase()}`;

// Satu request dipakai bersama semua badge di layar.
function loadKeys(): Promise<Set<string>> {
  if (!cache || Date.now() - cache.at > TTL_MS) {
    cache = {
      at: Date.now(),
      keys: getDiscontinuedItemsAction()
        .then((items) => new Set(items.map((i) => keyOf(i.type, i.nama))))
        .catch(() => new Set<string>()),
    };
  }
  return cache.keys;
}

/** Penanda "Discontinue" untuk label input. Tidak menampilkan apa pun bila bukan. */
export function DiscontinueBadge({
  kategori,
  nama,
}: {
  kategori: string | null | undefined;
  nama: string | null | undefined;
}) {
  const [keys, setKeys] = useState<Set<string> | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadKeys().then((k) => {
      if (!cancelled) setKeys(k);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const type = TYPE_BY_KATEGORI[kategori ?? ""];
  if (!type || !nama || !keys?.has(keyOf(type, nama))) return null;

  return (
    <span className="mt-0.5 inline-block rounded bg-red-100 px-1 text-[9px] font-bold uppercase text-red-700">
      Discontinue
    </span>
  );
}

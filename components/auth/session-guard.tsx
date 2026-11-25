"use client";

import { useCallback, useEffect } from "react";
import { usePathname } from "next/navigation";
import { LOGIN_EXPIRED_PATH, SESSION_EXPIRED_HEADER } from "@/services/session";

const CHECK_INTERVAL_MS = 30_000;

/**
 * Memutus sesi begitu habis, termasuk saat aplikasi dibiarkan terbuka. Pindah
 * halaman memakai full reload supaya semua data di memori client ikut hilang.
 */
export function SessionGuard({ expiresInMs }: { expiresInMs: number }) {
  const pathname = usePathname();

  const endSession = useCallback(() => {
    // Sembunyikan isi halaman seketika, tidak menunggu halaman login termuat.
    document.body.style.visibility = "hidden";
    window.location.replace(LOGIN_EXPIRED_PATH);
  }, []);

  // Response "sesi habis" ditangani pembungkus window.fetch di bawah.
  const checkSession = useCallback(async () => {
    try {
      await fetch("/api/session", { cache: "no-store" });
    } catch {
      // Jaringan putus: jangan logout, cek lagi di putaran berikutnya.
    }
  }, []);

  // Semua Server Action lewat window.fetch; begitu dibalas "sesi habis",
  // langsung logout tanpa membiarkan komponen memproses hasilnya.
  // Effect ini harus paling atas supaya terpasang sebelum cek sesi pertama.
  useEffect(() => {
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const res = await originalFetch(...args);
      if (res.headers.has(SESSION_EXPIRED_HEADER)) {
        endSession();
        return new Promise<Response>(() => {});
      }
      return res;
    };
    return () => {
      window.fetch = originalFetch;
    };
  }, [endSession]);

  // Habis tepat waktu, cek berkala, dan cek saat tab/laptop aktif kembali
  // (timer browser bisa tertunda saat tab di background atau perangkat sleep).
  useEffect(() => {
    // Deadline dari sisa umur versi server, jadi jam client yang meleset tidak berpengaruh.
    const deadline = Date.now() + expiresInMs;

    const verify = () => {
      if (Date.now() >= deadline) endSession();
      else void checkSession();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") verify();
    };
    // Tombol Back bisa memunculkan halaman lama dari bfcache setelah logout.
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) verify();
    };

    const expiryTimer = setTimeout(endSession, Math.max(expiresInMs, 0));
    const pollTimer = setInterval(verify, CHECK_INTERVAL_MS);
    window.addEventListener("focus", verify);
    window.addEventListener("pageshow", onPageShow);
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      clearTimeout(expiryTimer);
      clearInterval(pollTimer);
      window.removeEventListener("focus", verify);
      window.removeEventListener("pageshow", onPageShow);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [expiresInMs, endSession, checkSession]);

  // Cek ulang setiap pindah menu.
  useEffect(() => {
    void checkSession();
  }, [pathname, checkSession]);

  return null;
}

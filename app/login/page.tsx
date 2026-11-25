import type { Metadata } from "next";
import { LoginForm } from "./login-form";
import { utamaFont } from "./fonts";

export const metadata: Metadata = {
  title: "Masuk — PPS",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sessionExpired = (await searchParams).expired !== undefined;

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#7d5a91] via-[#c98a9b] to-[#f0a97e] px-4 py-10">
      {/* Judul di atas kartu */}
      <h1 className="mb-8 text-center text-3xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-4xl">
        WELCOME PPS
      </h1>

      {/* Kartu login — tanpa backdrop-blur (iOS Safari: blur bisa memblokir tap) */}
      <div className="w-full max-w-sm rounded-3xl border border-white/25 bg-white/85 p-7 shadow-2xl">
        <div className="mb-5 text-center">
          {/* Logo ditampilkan utuh (tanpa crop), sama seperti login WPS. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-pps.png"
            alt="PPS Logo"
            className="mx-auto h-36 w-auto max-w-[290px] object-contain drop-shadow-lg sm:h-44"
          />
          <p
            className={`${utamaFont.className} mt-1 text-base font-semibold tracking-wide text-slate-700 sm:text-lg`}
          >
            Plastic Production System
          </p>
        </div>

        {sessionExpired && (
          <p
            role="alert"
            className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-center text-sm font-medium text-rose-700"
          >
            Sesi Anda telah berakhir. Silakan login kembali.
          </p>
        )}

        <LoginForm />
      </div>

      <p className="mt-6 text-center text-xs text-white/80">
        Copyright © {new Date().getFullYear()}, PPS
        <br />
        All rights reserved.
      </p>
    </div>
  );
}

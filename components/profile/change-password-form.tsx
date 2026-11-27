"use client";

import { useState, useTransition, type FormEvent } from "react";
import { changePasswordAction } from "@/app/(app)/profile/actions";
import { LOGIN_EXPIRED_PATH } from "@/services/session";
import {
  EyeIcon,
  EyeOffIcon,
  KeyIcon,
  Loader2Icon,
} from "@/components/dashboard/icons";

// Sama dengan aturan di WPS web dan pps-tablet.
const MIN_LENGTH = 6;

type Notice = { type: "success" | "error"; text: string };

export function ChangePasswordForm() {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [pending, startTransition] = useTransition();

  let newError = "";
  if (newPassword) {
    if (newPassword !== newPassword.trim()) {
      newError = "Tidak boleh diawali atau diakhiri spasi.";
    } else if (newPassword.length < MIN_LENGTH) {
      newError = `Minimal ${MIN_LENGTH} karakter.`;
    } else if (newPassword === oldPassword) {
      newError = "Harus berbeda dari password saat ini.";
    }
  }
  const confirmError =
    confirmPassword && confirmPassword !== newPassword ? "Konfirmasi tidak cocok." : "";

  const canSubmit =
    !pending &&
    oldPassword !== "" &&
    newPassword !== "" &&
    !newError &&
    confirmPassword === newPassword;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;
    setNotice(null);

    startTransition(async () => {
      try {
        const result = await changePasswordAction({
          oldPassword,
          newPassword,
          confirmPassword,
        });
        if (result.ok) {
          setOldPassword("");
          setNewPassword("");
          setConfirmPassword("");
          setNotice({
            type: "success",
            text: "Password berhasil diganti. Gunakan password baru saat login berikutnya.",
          });
        } else if (result.expired) {
          window.location.replace(LOGIN_EXPIRED_PATH);
        } else {
          setNotice({ type: "error", text: result.error });
        }
      } catch {
        setNotice({ type: "error", text: "Gagal mengganti password. Coba lagi." });
      }
    });
  }

  return (
    <section className="rounded-xl border border-[#E2E6EA] bg-white">
      <h2 className="flex items-center gap-2 border-b border-[#E2E6EA] px-4 py-2.5 text-[14px] font-bold text-gray-800">
        <KeyIcon className="h-4 w-4 text-gray-500" />
        Ganti Password
      </h2>

      <form onSubmit={handleSubmit} className="space-y-3 p-4">
        {notice && (
          <p
            role={notice.type === "error" ? "alert" : "status"}
            className={`rounded-lg border px-3 py-2 text-[12.5px] font-semibold ${
              notice.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {notice.text}
          </p>
        )}

        <PasswordField
          label="Password Saat Ini"
          autoComplete="current-password"
          value={oldPassword}
          onChange={setOldPassword}
          disabled={pending}
        />
        <div className="grid items-start gap-3 sm:grid-cols-2">
          <PasswordField
            label="Password Baru"
            autoComplete="new-password"
            value={newPassword}
            onChange={setNewPassword}
            disabled={pending}
            hint={`Minimal ${MIN_LENGTH} karakter.`}
            error={newError}
          />
          <PasswordField
            label="Konfirmasi Password Baru"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            disabled={pending}
            error={confirmError}
          />
        </div>

        <div className="flex justify-end border-t border-[#E2E6EA] pt-3">
          <button
            type="submit"
            disabled={!canSubmit}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending && <Loader2Icon className="h-4 w-4 animate-spin" />}
            Simpan Password
          </button>
        </div>
      </form>
    </section>
  );
}

function PasswordField({
  label,
  autoComplete,
  value,
  onChange,
  disabled,
  hint,
  error,
}: {
  label: string;
  autoComplete: "current-password" | "new-password";
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  hint?: string;
  error?: string;
}) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOffIcon : EyeIcon;

  return (
    <div>
      <label className="block">
        <span className="text-[12px] font-semibold text-gray-500">{label}</span>
        <span className="relative mt-1 block">
          <input
            type={visible ? "text" : "password"}
            autoComplete={autoComplete}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            className={`w-full rounded-lg border py-2 pl-3 pr-10 text-[13px] text-gray-800 outline-none focus:ring-2 disabled:bg-gray-50 ${
              error ? "border-red-300" : "border-[#E2E6EA]"
            }`}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={`${visible ? "Sembunyikan" : "Lihat"} ${label}`}
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-gray-400 hover:text-gray-600"
          >
            <Icon className="h-4 w-4" />
          </button>
        </span>
      </label>
      {(error || hint) && (
        <p className={`mt-1 text-[11.5px] ${error ? "text-red-600" : "text-gray-400"}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

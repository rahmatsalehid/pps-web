"use server";

import { cookies } from "next/headers";
import { ApiRequestError } from "@/services/api";
import {
  AUTH_TOKEN_COOKIE,
  changePasswordRequest,
  type ChangePasswordPayload,
} from "@/services/auth-service";

export type ChangePasswordResult =
  | { ok: true }
  | { ok: false; error: string; expired?: boolean };

export async function changePasswordAction(
  input: ChangePasswordPayload,
): Promise<ChangePasswordResult> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value;
  if (!token) {
    return { ok: false, error: "Sesi Anda telah berakhir.", expired: true };
  }

  try {
    // User yang diganti passwordnya ditentukan backend dari token, bukan dari input.
    const { status, data } = await changePasswordRequest(token, {
      oldPassword: String(input.oldPassword ?? ""),
      newPassword: String(input.newPassword ?? ""),
      confirmPassword: String(input.confirmPassword ?? ""),
    });
    if (status === 401) {
      return { ok: false, error: "Sesi Anda telah berakhir.", expired: true };
    }
    if (status >= 400 || !data.success) {
      return { ok: false, error: data.message ?? "Gagal mengganti password." };
    }
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error:
        e instanceof ApiRequestError
          ? e.message
          : "Terjadi kesalahan tak terduga.",
    };
  }
}

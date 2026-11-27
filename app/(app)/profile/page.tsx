import type { Metadata } from "next";
import { cookies } from "next/headers";
import {
  AUTH_TOKEN_COOKIE,
  AUTH_USER_COOKIE,
  fetchMyPermissions,
  fetchMyProfile,
  readSessionUser,
} from "@/services/auth-service";
import { ChangePasswordForm } from "@/components/profile/change-password-form";

export const metadata: Metadata = {
  title: "Profil Saya — PPS",
};

export default async function ProfilePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value;
  const user = readSessionUser(cookieStore.get(AUTH_USER_COOKIE)?.value);

  let permissionLabel = "-";
  try {
    const permissions = (await fetchMyPermissions(token)).data.permissions ?? [];
    if (permissions.includes("*")) permissionLabel = "Semua akses";
    else if (permissions.length) permissionLabel = `${permissions.length} hak akses`;
  } catch {
    permissionLabel = "-";
  }

  // NIK & company diambil dari database, karena cookie sesi login lama tidak
  // menyimpannya. Cookie hanya jadi cadangan kalau backend gagal menjawab.
  let nik = user.nik;
  let companyId = user.companyId;
  if (token) {
    try {
      // Ambil field tertentu saja: respons backend juga memuat kolom Password.
      const profile = (await fetchMyProfile(token)).data.data;
      nik = String(profile?.Nik ?? "").trim() || nik;
      companyId = String(profile?.CompanyID ?? "").trim() || companyId;
    } catch {
      // pakai nilai dari cookie
    }
  }

  const accountFields = [
    { label: "Nama Lengkap", value: user.fullName },
    { label: "Username", value: user.username },
    { label: "NIK", value: nik },
    { label: "Company", value: companyId },
    { label: "Group", value: user.uGroupName },
    { label: "Permission", value: permissionLabel },
  ];

  return (
    <div className="h-full min-h-0 overflow-auto bg-[#F3F5F8] p-3">
      <div className="mx-auto grid max-w-5xl gap-3 lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="h-fit rounded-xl border border-[#E2E6EA] bg-white p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-xl font-semibold text-white">
              {initials(user.fullName || user.username)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-bold text-gray-800">
                {user.fullName}
              </p>
              <p className="truncate text-[12.5px] text-gray-500">{user.username}</p>
              {user.uGroupName && (
                <span className="mt-1 inline-block rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                  {user.uGroupName}
                </span>
              )}
            </div>
          </div>
        </aside>

        <div className="space-y-3">
          <section className="rounded-xl border border-[#E2E6EA] bg-white">
            <h2 className="border-b border-[#E2E6EA] px-4 py-2.5 text-[14px] font-bold text-gray-800">
              Informasi Akun
            </h2>
            <dl className="grid gap-x-4 gap-y-3 p-4 sm:grid-cols-2">
              {accountFields.map((field) => (
                <div key={field.label} className="min-w-0">
                  <dt className="text-[12px] font-semibold text-gray-500">
                    {field.label}
                  </dt>
                  <dd className="mt-1 truncate rounded-lg border border-[#E2E6EA] bg-gray-50 px-3 py-2 text-[13px] text-gray-800">
                    {field.value || "-"}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <ChangePasswordForm />
        </div>
      </div>
    </div>
  );
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts.length === 1 ? parts[0][0] : parts[0][0] + parts[1][0]).toUpperCase();
}

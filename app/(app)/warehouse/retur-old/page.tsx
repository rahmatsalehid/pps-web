import type { Metadata } from "next";
import { cookies } from "next/headers";
import {
  AUTH_TOKEN_COOKIE,
  fetchMyPermissions,
  hasPermission,
} from "@/services/auth-service";
import { ReturOldWorkspace } from "@/components/warehouse/retur-old/retur-old-workspace";

export const metadata: Metadata = {
  title: "Retur Old — PPS",
};

export default async function ReturOldPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value;

  let canRead = false;
  let canCreate = false;
  let canDelete = false;
  try {
    const me = await fetchMyPermissions(token);
    const perms = me.data.permissions;
    canRead = hasPermission(perms, "retur_old:read");
    canCreate = hasPermission(perms, "retur_old:create");
    canDelete = hasPermission(perms, "retur_old:delete");
  } catch {
    canRead = false;
    canCreate = false;
    canDelete = false;
  }

  if (!canRead) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-center text-sm text-gray-500">
        Anda tidak memiliki akses ke Retur Old.
      </div>
    );
  }

  return <ReturOldWorkspace canCreate={canCreate} canDelete={canDelete} />;
}

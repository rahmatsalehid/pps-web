"use server";

import { cookies } from "next/headers";
import { AUTH_TOKEN_COOKIE } from "@/services/auth-service";
import {
  fetchDiscontinuedItems,
  type DiscontinuedItem,
} from "@/services/master-barang-service";

/** Daftar barang discontinue untuk penanda di bagian input. Gagal = tanpa penanda. */
export async function getDiscontinuedItemsAction(): Promise<DiscontinuedItem[]> {
  try {
    const token = (await cookies()).get(AUTH_TOKEN_COOKIE)?.value;
    return await fetchDiscontinuedItems(token);
  } catch {
    return [];
  }
}

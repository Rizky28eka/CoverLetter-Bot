import "server-only";
import { unstable_rethrow } from "next/navigation";
import { UserError } from "./errors";
import type { ActionState } from "./types";

/** Membungkus server action: pesan aman ditampilkan, kesalahan lain dicatat di server. */
export async function run(work: () => Promise<ActionState | void>): Promise<ActionState> {
  try {
    return (await work()) ?? {};
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof UserError) return { error: error.message };
    console.error(error);
    return { error: "Terjadi kesalahan di server. Coba lagi." };
  }
}

export function toId(value: unknown): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0 || id > 2_147_483_647) throw new UserError("Data tidak ditemukan");
  return id;
}

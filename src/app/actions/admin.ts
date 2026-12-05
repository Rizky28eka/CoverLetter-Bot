"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { run, toId } from "@/lib/action";
import { requireAdmin } from "@/lib/auth";
import { randomToken, sha256 } from "@/lib/crypto";
import { query } from "@/lib/db";
import { UserError } from "@/lib/errors";
import type { ActionState } from "@/lib/types";
import { parseForm } from "@/lib/validation";

export async function createInvite(_: ActionState, form: FormData): Promise<ActionState> {
  return run(async () => {
    const admin = await requireAdmin();
    const { note } = parseForm(z.object({ note: z.string().trim().max(100).default("") }), form);
    const code = randomToken(12);
    await query(
      "INSERT INTO invites (code_hash, note, created_by, expires_at) VALUES ($1, $2, $3, now() + interval '7 days')",
      [sha256(code), note, admin.id],
    );
    revalidatePath("/admin");
    const base = (process.env.APP_URL ?? "").replace(/\/$/, "");
    return { ok: `Tautan undangan (hanya tampil sekali, berlaku 7 hari): ${base}/daftar?kode=${code}` };
  });
}

export async function deleteInvite(id: number): Promise<ActionState> {
  return run(async () => {
    await requireAdmin();
    await query("DELETE FROM invites WHERE id = $1 AND used_at IS NULL", [toId(id)]);
    revalidatePath("/admin");
  });
}

export async function setUserDisabled(id: number, disabled: boolean): Promise<ActionState> {
  return run(async () => {
    const admin = await requireAdmin();
    if (toId(id) === admin.id) throw new UserError("Anda tidak bisa menonaktifkan akun sendiri.");
    await query("UPDATE users SET disabled = $2 WHERE id = $1", [id, Boolean(disabled)]);
    if (disabled) await query("DELETE FROM sessions WHERE user_id = $1", [id]);
    revalidatePath("/admin");
  });
}

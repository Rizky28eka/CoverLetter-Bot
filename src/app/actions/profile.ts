"use server";

import { revalidatePath } from "next/cache";
import { run } from "@/lib/action";
import { requireUser } from "@/lib/auth";
import { encrypt } from "@/lib/crypto";
import { MAX_CV_BYTES, readCvText } from "@/lib/cv";
import { query } from "@/lib/db";
import { getSmtp } from "@/lib/data";
import { UserError } from "@/lib/errors";
import { SMTP_PORTS } from "@/lib/mail";
import { privateHostsAllowed } from "@/lib/net-guard";
import type { ActionState } from "@/lib/types";
import { parseForm, profileSchema, smtpSchema } from "@/lib/validation";

export async function saveProfile(_: ActionState, form: FormData): Promise<ActionState> {
  return run(async () => {
    const user = await requireUser();
    const p = parseForm(profileSchema, form);
    const columns = Object.keys(p) as (keyof typeof p)[];
    await query(
      `INSERT INTO profiles (user_id, ${columns.join(", ")}) VALUES ($1, ${columns.map((_, i) => `$${i + 2}`).join(", ")})
       ON CONFLICT (user_id) DO UPDATE SET ${columns.map((c) => `${c} = excluded.${c}`).join(", ")}, updated_at = now()`,
      [user.id, ...columns.map((c) => p[c])],
    );
    revalidatePath("/", "layout");
    return { ok: "Profil disimpan." };
  });
}

export async function uploadCv(_: ActionState, form: FormData): Promise<ActionState> {
  return run(async () => {
    const user = await requireUser();
    const file = form.get("cv");
    if (!(file instanceof File) || file.size === 0) throw new UserError("Pilih berkas PDF terlebih dahulu.");
    if (file.size > MAX_CV_BYTES) throw new UserError("Ukuran CV maksimal 5 MB");
    const bytes = Buffer.from(await file.arrayBuffer());
    const content = await readCvText(bytes);
    await query(
      `INSERT INTO cvs (user_id, filename, data, content) VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id) DO UPDATE SET filename = excluded.filename, data = excluded.data,
         content = excluded.content, uploaded_at = now()`,
      [user.id, file.name.slice(0, 200), bytes, content],
    );
    revalidatePath("/profil");
    return { ok: "CV diunggah dan teksnya berhasil dibaca." };
  });
}

export async function deleteCv(): Promise<ActionState> {
  return run(async () => {
    const user = await requireUser();
    await query("DELETE FROM cvs WHERE user_id = $1", [user.id]);
    revalidatePath("/profil");
    return { ok: "CV dihapus." };
  });
}

export async function saveSmtp(_: ActionState, form: FormData): Promise<ActionState> {
  return run(async () => {
    const user = await requireUser();
    const input = parseForm(smtpSchema, form);
    if (!privateHostsAllowed() && !SMTP_PORTS.includes(input.port)) throw new UserError("Port SMTP harus 465 atau 587");
    const existing = await getSmtp(user.id);
    // Sandi lama tidak boleh diteruskan ke server lain tanpa diketik ulang.
    const sameServer = existing && existing.host === input.host && existing.username === input.username;
    if (!input.password && !sameServer) throw new UserError("Kata sandi SMTP wajib diisi.");
    const password = input.password ? encrypt(input.password.replace(/\s+/g, "")) : existing!.password_enc;
    await query(
      `INSERT INTO smtp_settings (user_id, host, port, username, password_enc) VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id) DO UPDATE SET host = excluded.host, port = excluded.port,
         username = excluded.username, password_enc = excluded.password_enc`,
      [user.id, input.host, input.port, input.username, password],
    );
    revalidatePath("/pengaturan");
    return { ok: "Pengaturan email disimpan." };
  });
}

export async function deleteSmtp(): Promise<ActionState> {
  return run(async () => {
    const user = await requireUser();
    await query("DELETE FROM smtp_settings WHERE user_id = $1", [user.id]);
    revalidatePath("/pengaturan");
    return { ok: "Pengaturan email dihapus." };
  });
}

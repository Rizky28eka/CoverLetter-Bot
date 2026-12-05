"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { run } from "@/lib/action";
import { createSession, destroyOtherSessions, destroySession, requireUser } from "@/lib/auth";
import { sha256 } from "@/lib/crypto";
import { queryOne, query, transaction } from "@/lib/db";
import { UserError } from "@/lib/errors";
import { hashPassword, verifyPassword } from "@/lib/password";
import { allow } from "@/lib/ratelimit";
import { registrationOpen } from "@/lib/registration";
import type { ActionState } from "@/lib/types";
import { emailSchema, parseForm, passwordSchema } from "@/lib/validation";

const WINDOW = 15 * 60 * 1000;
const clientIp = async () => (await headers()).get("x-real-ip") ?? "lokal";
// Dipakai saat email tidak terdaftar agar waktu respons tidak membocorkan keberadaan akun.
const dummyHash = hashPassword("kata-sandi-pembanding");

export async function login(_: ActionState, form: FormData): Promise<ActionState> {
  return run(async () => {
    const input = parseForm(z.object({ email: emailSchema, password: z.string().min(1, "Kata sandi wajib diisi").max(200) }), form);
    const ip = await clientIp();
    if (!allow(`login:${ip}`, 30, WINDOW) || !allow(`login:${ip}:${input.email}`, 8, WINDOW)) {
      throw new UserError("Terlalu banyak percobaan. Coba lagi dalam 15 menit.");
    }
    const user = await queryOne<{ id: number; password_hash: string; disabled: boolean }>(
      "SELECT id, password_hash, disabled FROM users WHERE email = $1",
      [input.email],
    );
    const valid = await verifyPassword(input.password, user?.password_hash ?? (await dummyHash));
    if (!user || !valid || user.disabled) throw new UserError("Email atau kata sandi salah.");
    await createSession(user.id);
    redirect("/dasbor");
  });
}

export async function register(_: ActionState, form: FormData): Promise<ActionState> {
  return run(async () => {
    const input = parseForm(
      z.object({ code: z.string().trim().max(100).default(""), email: emailSchema, password: passwordSchema, situs: z.string().max(200).default("") }),
      form,
    );
    const open = registrationOpen();
    if (!open && !input.code) throw new UserError("Kode undangan wajib diisi.");
    // Isian tersembunyi yang hanya diisi oleh bot.
    if (input.situs) throw new UserError("Pendaftaran ditolak.");
    if (!allow(`daftar:${await clientIp()}`, 5, 60 * 60 * 1000)) throw new UserError("Terlalu banyak percobaan daftar. Coba lagi dalam satu jam.");
    const passwordHash = await hashPassword(input.password);
    const userId = await transaction(async (db) => {
      let inviteId: number | null = null;
      if (!open) {
        const invite = await db.query<{ id: number }>(
          "SELECT id FROM invites WHERE code_hash = $1 AND used_at IS NULL AND expires_at > now() FOR UPDATE",
          [sha256(input.code)],
        );
        if (!invite.rows[0]) throw new UserError("Kode undangan tidak valid atau sudah dipakai.");
        inviteId = invite.rows[0].id;
      }
      const user = await db.query<{ id: number }>(
        "INSERT INTO users (email, password_hash) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING RETURNING id",
        [input.email, passwordHash],
      );
      if (!user.rows[0]) throw new UserError("Email sudah terdaftar.");
      if (inviteId) await db.query("UPDATE invites SET used_by = $1, used_at = now() WHERE id = $2", [user.rows[0].id, inviteId]);
      await db.query("INSERT INTO profiles (user_id, email) VALUES ($1, $2)", [user.rows[0].id, input.email]);
      return user.rows[0].id;
    });
    await createSession(userId);
    redirect("/profil");
  });
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/masuk");
}

export async function changePassword(_: ActionState, form: FormData): Promise<ActionState> {
  return run(async () => {
    const user = await requireUser();
    const input = parseForm(z.object({ current: z.string().max(200), password: passwordSchema }), form);
    if (!allow(`sandi:${user.id}`, 8, WINDOW)) throw new UserError("Terlalu banyak percobaan. Coba lagi nanti.");
    const row = await queryOne<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = $1", [user.id]);
    if (!row || !(await verifyPassword(input.current, row.password_hash))) throw new UserError("Kata sandi saat ini salah.");
    await query("UPDATE users SET password_hash = $1 WHERE id = $2", [await hashPassword(input.password), user.id]);
    await destroyOtherSessions(user.id);
    return { ok: "Kata sandi diganti." };
  });
}

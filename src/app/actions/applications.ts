"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { run, toId } from "@/lib/action";
import { generate } from "@/lib/ai";
import { requireUser } from "@/lib/auth";
import { decrypt } from "@/lib/crypto";
import { getApplication, getCvFile, getCvInfo, getDocument, getProfile, getSmtp, withAiQuota } from "@/lib/data";
import { query, queryOne } from "@/lib/db";
import { UserError } from "@/lib/errors";
import { fileName, toPdf } from "@/lib/export";
import { fetchJobDescription } from "@/lib/job-fetch";
import { sendMail } from "@/lib/mail";
import { allow } from "@/lib/ratelimit";
import type { ActionState } from "@/lib/types";
import { applicationSchema, documentSchema, emailSchema, generateSchema, parseForm } from "@/lib/validation";

export async function importJob(url: string): Promise<ActionState & { text?: string }> {
  let text: string | undefined;
  const state = await run(async () => {
    const user = await requireUser();
    if (!allow(`impor:${user.id}`, 20, 10 * 60 * 1000)) throw new UserError("Terlalu sering mengambil URL. Tunggu sebentar.");
    text = await fetchJobDescription(String(url).slice(0, 2000).trim());
    return { ok: "Deskripsi diambil. Periksa dan rapikan sebelum disimpan." };
  });
  return { ...state, text };
}

export async function saveApplication(_: ActionState, form: FormData): Promise<ActionState> {
  return run(async () => {
    const user = await requireUser();
    const a = parseForm(applicationSchema, form);
    const columns = Object.keys(a) as (keyof typeof a)[];
    const values = columns.map((c) => a[c]);
    if (!form.get("id")) {
      const row = await queryOne<{ id: number }>(
        `INSERT INTO applications (user_id, ${columns.join(", ")})
         VALUES ($1, ${columns.map((_, i) => `$${i + 2}`).join(", ")}) RETURNING id`,
        [user.id, ...values],
      );
      redirect(`/lamaran/${row!.id}`);
    }
    const id = toId(form.get("id"));
    const updated = await queryOne(
      `UPDATE applications SET ${columns.map((c, i) => `${c} = $${i + 3}`).join(", ")}, updated_at = now()
       WHERE id = $1 AND user_id = $2 RETURNING id`,
      [id, user.id, ...values],
    );
    if (!updated) throw new UserError("Lamaran tidak ditemukan.");
    revalidatePath(`/lamaran/${id}`);
    return { ok: "Lamaran disimpan." };
  });
}

export async function deleteApplication(id: number): Promise<ActionState> {
  return run(async () => {
    const user = await requireUser();
    await query("DELETE FROM applications WHERE id = $1 AND user_id = $2", [toId(id), user.id]);
    revalidatePath("/dasbor");
    redirect("/dasbor");
  });
}

export async function generateDocument(_: ActionState, form: FormData): Promise<ActionState> {
  return run(async () => {
    const user = await requireUser();
    const id = toId(form.get("application_id"));
    const options = parseForm(generateSchema, form);
    const [application, profile, cv] = await Promise.all([getApplication(user.id, id), getProfile(user.id), getCvInfo(user.id)]);
    if (!application) throw new UserError("Lamaran tidak ditemukan.");
    if (!profile.nama) throw new UserError("Lengkapi profil Anda (minimal nama) sebelum memakai AI.");
    if (options.type === "saran_cv" && (!cv || !application.job_description)) {
      throw new UserError("Saran CV memerlukan CV yang sudah diunggah dan deskripsi pekerjaan.");
    }
    if (options.type === "surat_lamaran" && !cv && !profile.pengalaman && !profile.pendidikan) {
      throw new UserError("Unggah CV atau isi pendidikan/pengalaman di profil agar surat tidak kosong.");
    }
    const result = await withAiQuota(user.id, () =>
      generate({ ...options, profile, application, cvText: cv?.content ?? "" }),
    );
    const subjects = {
      surat_lamaran: `Lamaran Kerja - ${application.posisi} - ${profile.nama}`,
      terima_kasih: `Terima Kasih - ${application.posisi} - ${profile.nama}`,
      tindak_lanjut: `Tindak Lanjut Lamaran - ${application.posisi} - ${profile.nama}`,
      saran_cv: `Saran CV - ${application.posisi}`,
    };
    await query(
      `INSERT INTO documents (application_id, user_id, type, subject, content, match_score, strengths, gaps)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [id, user.id, options.type, result.subject || subjects[options.type], result.content, result.match_score, result.strengths, result.gaps],
    );
    await query("UPDATE applications SET updated_at = now() WHERE id = $1 AND user_id = $2", [id, user.id]);
    revalidatePath(`/lamaran/${id}`);
    return { ok: "Dokumen dibuat. Periksa isinya sebelum dikirim." };
  });
}

export async function saveDocument(_: ActionState, form: FormData): Promise<ActionState> {
  return run(async () => {
    const user = await requireUser();
    const id = toId(form.get("id"));
    const input = parseForm(documentSchema, form);
    const row = await queryOne<{ application_id: number }>(
      "UPDATE documents SET subject = $3, content = $4, updated_at = now() WHERE id = $1 AND user_id = $2 RETURNING application_id",
      [id, user.id, input.subject, input.content],
    );
    if (!row) throw new UserError("Dokumen tidak ditemukan.");
    revalidatePath(`/lamaran/${row.application_id}`);
    return { ok: "Perubahan disimpan." };
  });
}

export async function deleteDocument(id: number): Promise<ActionState> {
  return run(async () => {
    const user = await requireUser();
    const row = await queryOne<{ application_id: number }>(
      "DELETE FROM documents WHERE id = $1 AND user_id = $2 RETURNING application_id",
      [toId(id), user.id],
    );
    if (row) revalidatePath(`/lamaran/${row.application_id}`);
    return { ok: "Dokumen dihapus." };
  });
}

export async function sendDocument(_: ActionState, form: FormData): Promise<ActionState> {
  return run(async () => {
    const user = await requireUser();
    const id = toId(form.get("id"));
    const input = parseForm(z.object({ to: emailSchema, attach_cv: z.string().optional() }), form);
    const [doc, smtp, profile] = await Promise.all([getDocument(user.id, id), getSmtp(user.id), getProfile(user.id)]);
    if (!doc || doc.type === "saran_cv") throw new UserError("Dokumen ini tidak bisa dikirim.");
    if (!smtp) throw new UserError("Atur dulu akun email pengirim di menu Pengaturan.");
    if (!allow(`kirim:${user.id}`, 20, 60 * 60 * 1000)) throw new UserError("Batas pengiriman email per jam tercapai.");

    const attachments: { filename: string; content: Buffer; contentType: string }[] = [];
    if (doc.type === "surat_lamaran") {
      attachments.push({
        filename: fileName(["Surat_Lamaran", doc.perusahaan, doc.posisi], "pdf"),
        content: Buffer.from(await toPdf(doc.subject, doc.content)),
        contentType: "application/pdf",
      });
    }
    if (input.attach_cv) {
      const cv = await getCvFile(user.id);
      if (!cv) throw new UserError("CV belum diunggah.");
      attachments.push({ filename: cv.filename, content: cv.data, contentType: "application/pdf" });
    }
    await sendMail(
      { host: smtp.host, port: smtp.port, username: smtp.username, password: decrypt(smtp.password_enc) },
      { fromName: profile.nama, to: input.to, subject: doc.subject || "(tanpa subjek)", text: doc.content, attachments },
    );
    await query("UPDATE documents SET sent_to = $3, sent_at = now() WHERE id = $1 AND user_id = $2", [id, user.id, input.to]);
    if (doc.type === "surat_lamaran") {
      await query(
        `UPDATE applications SET status = CASE WHEN status = 'draf' THEN 'terkirim' ELSE status END,
           tanggal_lamar = coalesce(tanggal_lamar, (now() AT TIME ZONE 'Asia/Jakarta')::date), updated_at = now()
         WHERE id = $1 AND user_id = $2`,
        [doc.application_id, user.id],
      );
    }
    revalidatePath(`/lamaran/${doc.application_id}`);
    return { ok: `Email terkirim ke ${input.to}.` };
  });
}

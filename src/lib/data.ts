// Semua kueri di sini dibatasi user_id agar data antar pengguna tidak tercampur.
import "server-only";
import { query, queryOne } from "./db";
import { UserError } from "./errors";
import { EMPTY_PROFILE, type Application, type Doc, type Profile, type Status } from "./types";

export async function getProfile(userId: number): Promise<Profile> {
  return (
    (await queryOne<Profile>(
      `SELECT nama, email, telepon, alamat, linkedin, github, ringkasan, pendidikan, pengalaman,
              keahlian_teknis, keahlian_non_teknis FROM profiles WHERE user_id = $1`,
      [userId],
    )) ?? EMPTY_PROFILE
  );
}

export const getCvInfo = (userId: number) =>
  queryOne<{ filename: string; content: string; uploaded_at: Date }>(
    "SELECT filename, content, uploaded_at FROM cvs WHERE user_id = $1",
    [userId],
  );

export const getCvFile = (userId: number) =>
  queryOne<{ filename: string; data: Buffer }>("SELECT filename, data FROM cvs WHERE user_id = $1", [userId]);

export const getSmtp = (userId: number) =>
  queryOne<{ host: string; port: number; username: string; password_enc: string }>(
    "SELECT host, port, username, password_enc FROM smtp_settings WHERE user_id = $1",
    [userId],
  );

const APP_COLUMNS = `id, posisi, perusahaan, sumber, job_url, job_description, status, catatan,
  tanggal_lamar, tanggal_wawancara, updated_at`;

export const listApplications = (userId: number, status: Status | null, search: string) =>
  query<Application & { match_score: number | null }>(
    `SELECT ${APP_COLUMNS},
       (SELECT d.match_score FROM documents d WHERE d.application_id = a.id AND d.match_score IS NOT NULL
        ORDER BY d.created_at DESC LIMIT 1) AS match_score
     FROM applications a
     WHERE user_id = $1 AND ($2::text IS NULL OR status = $2)
       AND ($3 = '' OR strpos(lower(posisi || ' ' || perusahaan), lower($3)) > 0)
     ORDER BY updated_at DESC LIMIT 200`,
    [userId, status, search],
  );

export const countByStatus = (userId: number) =>
  query<{ status: Status; total: number }>(
    "SELECT status, count(*)::int AS total FROM applications WHERE user_id = $1 GROUP BY status",
    [userId],
  );

export const getApplication = (userId: number, id: number) =>
  queryOne<Application>(`SELECT ${APP_COLUMNS} FROM applications WHERE id = $1 AND user_id = $2`, [id, userId]);

const DOC_COLUMNS = `id, application_id, type, subject, content, match_score, strengths, gaps, sent_to, sent_at, created_at`;

export const listDocuments = (userId: number, applicationId: number) =>
  query<Doc>(`SELECT ${DOC_COLUMNS} FROM documents WHERE application_id = $1 AND user_id = $2 ORDER BY created_at DESC, id DESC`, [
    applicationId,
    userId,
  ]);

export const getDocument = (userId: number, id: number) =>
  queryOne<Doc & { posisi: string; perusahaan: string }>(
    `SELECT d.id, d.application_id, d.type, d.subject, d.content, d.match_score, d.strengths, d.gaps,
            d.sent_to, d.sent_at, d.created_at, a.posisi, a.perusahaan
     FROM documents d JOIN applications a ON a.id = d.application_id
     WHERE d.id = $1 AND d.user_id = $2`,
    [id, userId],
  );

export const aiLimit = () => Number(process.env.AI_DAILY_LIMIT) || 50;
const TODAY = "(now() AT TIME ZONE 'Asia/Jakarta')::date";

export async function aiUsedToday(userId: number): Promise<number> {
  const row = await queryOne<{ count: number }>(`SELECT count FROM ai_usage WHERE user_id = $1 AND day = ${TODAY}`, [userId]);
  return row?.count ?? 0;
}

const globalLimit = () => Number(process.env.AI_GLOBAL_DAILY_LIMIT) || 200;

/** Memakai satu jatah AI secara atomik; jatah dikembalikan bila pekerjaan gagal. */
export async function withAiQuota<T>(userId: number, work: () => Promise<T>): Promise<T> {
  // Batas bersama melindungi kuota Gemini bila banyak akun dibuat sekaligus.
  const total = await queryOne<{ total: number }>(`SELECT coalesce(sum(count), 0)::int AS total FROM ai_usage WHERE day = ${TODAY}`);
  if (total!.total >= globalLimit()) throw new UserError("Kuota AI layanan hari ini sudah habis. Coba lagi besok.");
  const row = await queryOne(
    `INSERT INTO ai_usage (user_id, day, count) VALUES ($1, ${TODAY}, 1)
     ON CONFLICT (user_id, day) DO UPDATE SET count = ai_usage.count + 1 WHERE ai_usage.count < $2
     RETURNING count`,
    [userId, aiLimit()],
  );
  if (!row) throw new UserError(`Batas ${aiLimit()} permintaan AI hari ini sudah tercapai.`);
  try {
    return await work();
  } catch (error) {
    await query(`UPDATE ai_usage SET count = greatest(count - 1, 0) WHERE user_id = $1 AND day = ${TODAY}`, [userId]);
    throw error;
  }
}

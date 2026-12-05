import { z } from "zod";
import { UserError } from "./errors.ts";
import { DOC_TYPES, LANGUAGES, STATUSES, STYLES } from "./types.ts";

const text = (max: number) => z.string().trim().max(max, `Maksimal ${max} karakter`).default("");
const required = (label: string, max: number) =>
  z.string().trim().min(1, `${label} wajib diisi`).max(max, `${label} maksimal ${max} karakter`);
export const emailSchema = z.string().trim().toLowerCase().max(200).pipe(z.email("Alamat email tidak valid"));
export const passwordSchema = z.string().min(10, "Kata sandi minimal 10 karakter").max(200);
const optionalDate = z
  .union([z.literal(""), z.iso.date("Tanggal tidak valid")])
  .default("")
  .transform((v) => v || null);
const skills = text(3000).transform((v) =>
  v.split(/[,\n]/).map((s) => s.trim()).filter(Boolean).slice(0, 60),
);

export const profileSchema = z.object({
  nama: required("Nama", 120),
  email: z.union([z.literal(""), emailSchema]).default(""),
  telepon: text(40),
  alamat: text(300),
  linkedin: text(200),
  github: text(200),
  ringkasan: text(2000),
  pendidikan: text(3000),
  pengalaman: text(8000),
  keahlian_teknis: skills,
  keahlian_non_teknis: skills,
});

export const applicationSchema = z.object({
  posisi: required("Posisi", 150),
  perusahaan: required("Nama perusahaan", 150),
  sumber: text(150),
  job_url: z.union([z.literal(""), z.url({ protocol: /^https?$/, error: "URL lowongan tidak valid" }).max(2000)]).default(""),
  job_description: text(20_000),
  status: z.enum(STATUSES).default("draf"),
  catatan: text(5000),
  tanggal_lamar: optionalDate,
  tanggal_wawancara: optionalDate,
});

export const generateSchema = z.object({
  type: z.enum(DOC_TYPES),
  style: z.enum(STYLES).default("Formal"),
  language: z.enum(LANGUAGES).default("Indonesia"),
  notes: text(1000),
});

export const documentSchema = z.object({
  subject: text(200).transform((v) => v.replace(/\s+/g, " ")),
  content: required("Isi dokumen", 30_000),
});

export const smtpSchema = z.object({
  host: required("Host SMTP", 200).pipe(z.string().regex(/^[A-Za-z0-9.-]+$/, "Host SMTP tidak valid")),
  port: z.coerce.number().int().min(1).max(65535),
  username: emailSchema,
  password: z.string().max(200).default(""),
});

export function parseForm<S extends z.ZodType>(schema: S, form: FormData): z.output<S> {
  const raw: Record<string, string> = {};
  for (const [key, value] of form) if (typeof value === "string") raw[key] = value;
  const result = schema.safeParse(raw);
  if (!result.success) throw new UserError(result.error.issues[0].message);
  return result.data;
}

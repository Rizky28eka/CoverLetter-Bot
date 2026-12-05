export const STATUSES = ["draf", "terkirim", "wawancara", "ditawari", "diterima", "ditolak"] as const;
export type Status = (typeof STATUSES)[number];
export const STATUS_LABEL: Record<Status, string> = {
  draf: "Draf",
  terkirim: "Terkirim",
  wawancara: "Wawancara",
  ditawari: "Ditawari",
  diterima: "Diterima",
  ditolak: "Ditolak",
};

export const DOC_TYPES = ["surat_lamaran", "terima_kasih", "tindak_lanjut", "saran_cv"] as const;
export type DocType = (typeof DOC_TYPES)[number];
export const DOC_LABEL: Record<DocType, string> = {
  surat_lamaran: "Surat Lamaran",
  terima_kasih: "Email Terima Kasih",
  tindak_lanjut: "Email Tindak Lanjut",
  saran_cv: "Saran Perbaikan CV",
};

export const STYLES = ["Formal", "Kreatif", "Percaya Diri"] as const;
export const LANGUAGES = ["Indonesia", "Inggris"] as const;

export type Profile = {
  nama: string;
  email: string;
  telepon: string;
  alamat: string;
  linkedin: string;
  github: string;
  ringkasan: string;
  pendidikan: string;
  pengalaman: string;
  keahlian_teknis: string[];
  keahlian_non_teknis: string[];
};

export const EMPTY_PROFILE: Profile = {
  nama: "", email: "", telepon: "", alamat: "", linkedin: "", github: "",
  ringkasan: "", pendidikan: "", pengalaman: "", keahlian_teknis: [], keahlian_non_teknis: [],
};

export type Application = {
  id: number;
  posisi: string;
  perusahaan: string;
  sumber: string;
  job_url: string;
  job_description: string;
  status: Status;
  catatan: string;
  tanggal_lamar: string | null;
  tanggal_wawancara: string | null;
  updated_at: Date;
};

export type Doc = {
  id: number;
  application_id: number;
  type: DocType;
  subject: string;
  content: string;
  match_score: number | null;
  strengths: string[];
  gaps: string[];
  sent_to: string | null;
  sent_at: Date | null;
  created_at: Date;
};

export type ActionState = { error?: string; ok?: string };

export function formatDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(`${value}T00:00:00Z`) : value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "long", year: "numeric",
    timeZone: typeof value === "string" ? "UTC" : "Asia/Jakarta",
  }).format(date);
}

<div align="right">

[English](README.md) · **Bahasa Indonesia**

</div>

# Lamaran (CoverLetter-Bot) — Asisten Lamaran Kerja dengan AI

![Lamaran](docs/screenshots/landing.jpg)

[![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org) [![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org) [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org) [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com) [![Gemini](https://img.shields.io/badge/Gemini-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)](https://ai.google.dev)

**Lamaran** adalah aplikasi web yang menyusun surat lamaran dari CV Anda dengan **Google Gemini**, menilai kecocokan dengan lowongan, dan mencatat setiap lamaran.

**Situs:** [lamaran.hellobolo.id](https://lamaran.hellobolo.id)

## Daftar isi

- [Fitur](#fitur)
- [Tangkapan layar](#tangkapan-layar)
- [Arsitektur](#arsitektur)
- [Teknologi](#teknologi)
- [Memulai](#memulai)
- [Konfigurasi](#konfigurasi)
- [Pengujian](#pengujian)
- [Deployment](#deployment)
- [Struktur repositori](#struktur-repositori)
- [Pembuat](#pembuat)

## Fitur

**Lamaran**
- Lacak tiap lamaran dengan status, tanggal, catatan, dan pencarian.
- Ambil deskripsi lowongan dari URL, atau tempel sendiri.

**Dokumen AI (butuh kunci API Gemini)**
- Surat lamaran dengan skor kecocokan, kelebihan, dan kekurangan, dalam bahasa Indonesia atau Inggris.
- Email terima kasih, email tindak lanjut, dan saran CV.
- Sunting hasilnya, salin, unduh PDF atau DOCX, atau kirim lewat akun SMTP Anda.
- Kunci cadangan opsional, dipakai saat kunci sebelumnya gagal.

**Akun**
- Data terpisah per pengguna, profil pelamar, dan unggah CV (PDF berisi teks, maksimal 5 MB).
- Pendaftaran terbuka atau hanya undangan, dengan halaman admin.
- Batas AI harian per pengguna dan gabungan.

**Keamanan**
- Kata sandi di-hash (scrypt), kata sandi SMTP dienkripsi AES-256-GCM, perlindungan SSRF pada URL lowongan, dan pembatasan percobaan.

## Tangkapan layar

Tangkapan layar memakai **data contoh fiktif**.

| Daftar lamaran | Surat lamaran | Profil dan CV | Ponsel |
|---|---|---|---|
| <img src="docs/screenshots/dashboard.jpg" alt="Daftar lamaran" width="240" /> | <img src="docs/screenshots/document.jpg" alt="Surat lamaran" width="240" /> | <img src="docs/screenshots/profile.jpg" alt="Profil" width="240" /> | <img src="docs/screenshots/mobile.jpg" alt="Ponsel" width="130" /> |

## Arsitektur

```mermaid
flowchart LR
    B["Peramban"] -- HTTPS --> N["Nginx"]
    N --> A["Next.js<br/>App Router, server actions"]
    A --> D[("PostgreSQL")]
    A --> G["Gemini API"]
    A --> S["Server SMTP pengguna"]
```

## Teknologi

| Lapisan | Teknologi |
|---|---|
| Web | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Database | PostgreSQL, `pg`, migrasi SQL |
| AI | Google Gemini (`@google/genai`) |
| Dokumen | `unpdf`, `pdf-lib`, `docx`, Nodemailer |
| Tes | Vitest, Playwright |

## Memulai

Perlu Node.js 22+ dan PostgreSQL.

```bash
git clone https://github.com/Rizky28eka/CoverLetter-Bot.git
cd CoverLetter-Bot
npm ci
cp .env.example .env
npm run migrate
npm run create-admin -- you@example.com
npm run dev
```

Isi `.env` sebelum menjalankan migrasi. Aplikasi berjalan di http://localhost:3031.

## Konfigurasi

| Variabel | Kegunaan |
|---|---|
| `DATABASE_URL` | Koneksi PostgreSQL |
| `APP_SECRET` | Kunci enkripsi kata sandi SMTP (`openssl rand -hex 32`) |
| `APP_URL` | URL publik aplikasi |
| `GEMINI_API_KEY`, `GEMINI_API_KEY_2`, … | Kunci dari [Google AI Studio](https://aistudio.google.com/apikey) dan cadangan opsional |
| `GEMINI_MODEL` | Nama model |
| `AI_DAILY_LIMIT`, `AI_GLOBAL_DAILY_LIMIT` | Permintaan AI harian per pengguna dan gabungan |
| `REGISTRATION_OPEN` | `0` untuk hanya undangan (teks halaman publik mengandaikan pendaftaran terbuka) |
| `TEST_DATABASE_URL` | Database untuk tes peramban |

## Pengujian

```bash
npm run lint
npm run typecheck
npm test
npm run build:test && npm run test:e2e
```

Tes peramban **menghapus isi** database `TEST_DATABASE_URL`, yang namanya wajib berakhiran `_test`. Gemini dan SMTP ditiru, jadi tidak butuh kunci asli.

## Deployment

Folder `deploy/` berisi pengaturan yang dipakai situs live.

| Hal | Lokasi |
|---|---|
| Layanan | `deploy/lamaran.service` → `/etc/systemd/system/`, 127.0.0.1:3030, pengguna sistem `lamaran` |
| Nginx | `deploy/nginx-lamaran.hellobolo.id.conf` |
| Cadangan | `deploy/backup.sh`, dijadwalkan di `/etc/cron.d/lamaran-backup` → `/var/backups/lamaran/` |
| Rahasia | `.env` (`root:lamaran`, mode 640) |

Setelah mengubah kode jalankan `sudo deploy/update.sh`; setelah mengubah `.env` jalankan `sudo systemctl restart lamaran`. Mengganti `APP_SECRET` membuat kata sandi SMTP yang tersimpan tidak terbaca, sehingga pengguna harus mengisinya lagi.

## Struktur repositori

```text
.
├── src/        Halaman, komponen, dan logika server
├── db/         Migrasi SQL
├── scripts/    Skrip migrasi dan admin
├── tests/      Tes unit dan peramban
├── deploy/     systemd, Nginx, cadangan, dan pembaruan
└── docs/       Design system dan tangkapan layar
```

## Pembuat

**Rizky Eka Haryadi**  
[GitHub](https://github.com/Rizky28eka) · [LinkedIn](https://www.linkedin.com/in/rizky28eka/) · [Portfolio](https://heyeka.io)

# Lamaran (CoverLetter-Bot)

Aplikasi web untuk membuat surat lamaran dengan AI (Google Gemini), menilai kecocokan CV dengan lowongan, dan melacak lamaran kerja.

## Fitur

- Akun terpisah per pengguna; pendaftaran terbuka (atau hanya undangan dengan `REGISTRATION_OPEN=0`; teks halaman publik mengandaikan mode terbuka).
- Profil pelamar dan unggah CV (PDF berisi teks, maksimal 5 MB).
- Lamaran dengan status, tanggal, catatan, pencarian; deskripsi lowongan bisa diambil dari URL atau ditempel.
- Surat lamaran (dengan skor kecocokan, kelebihan, kekurangan), email terima kasih, email tindak lanjut, saran CV.
- Sunting hasil, salin, unduh PDF/DOCX, kirim lewat SMTP milik pengguna.
- Batas pemakaian AI harian per pengguna dan gabungan.

## Teknologi

Next.js (App Router, TypeScript), PostgreSQL, Tailwind CSS. Perlu Node.js 22 atau lebih baru.

## Pengembangan

```bash
npm ci
cp .env.example .env   # lalu isi nilainya
npm run migrate
npm run create-admin -- anda@contoh.com
npm run dev            # http://localhost:3031
```

## Pengujian

```bash
npm run lint
npm run typecheck
npm test
npm run build:test && npm run test:e2e
```

Tes e2e **menghapus isi** database `TEST_DATABASE_URL` (namanya wajib berakhiran `_test`). Gemini dan SMTP ditiru, jadi tidak butuh kunci asli.

## Server

| Hal | Lokasi |
|---|---|
| Layanan | `deploy/lamaran.service` → `/etc/systemd/system/`, port 127.0.0.1:3030, pengguna sistem `lamaran` |
| Nginx | `deploy/nginx-lamaran.hellobolo.id.conf` |
| Cadangan | `deploy/backup.sh`, dijadwalkan di `/etc/cron.d/lamaran-backup`, hasil di `/var/backups/lamaran/` |
| Rahasia | `.env` (`root:lamaran`, mode 640) |

Setelah mengubah kode: `sudo deploy/update.sh`. Setelah mengubah `.env`: `sudo systemctl restart lamaran`.

Mengganti `APP_SECRET` membuat kata sandi SMTP yang tersimpan tidak bisa dibaca; pengguna harus mengisinya lagi.

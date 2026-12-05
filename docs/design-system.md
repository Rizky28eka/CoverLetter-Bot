# Design system Lamaran

Contoh hidup ada di `/desain` (tidak diindeks). Token ada di `src/app/globals.css` (`@theme`).

## Dasar
- **Huruf:** Newsreader (judul, miring untuk kata aksen), DM Sans (isi), DM Mono (label kecil).
- **Warna:** navy dan iris sebagai warna utama; sage, cream, lilac, peach sebagai nuansa kartu.
- **Bentuk:** tombol pil, kartu radius 1.25rem, panel radius 2rem.

## Pola
| Pola | Komponen / kelas |
|---|---|
| Header mengambang dengan menu besar dan menu ponsel | `ui/site-header.tsx` |
| Hero langit berawan | `.sky`, `Clouds`, `PageHero` |
| Label kecil + judul serif | `SectionHeading`, `.eyebrow`, `.accent` |
| Kartu bernuansa dengan ikon titik | `FeatureCard`, `DotIcon` |
| Panel navy dengan diagram orbit | `.panel-navy`, `Orbit` |
| Cuplikan antarmuka mengambang | `.floating`, `ui/mocks.tsx` |
| Muncul saat digulir | `.reveal` (CSS saja, mati bila pengguna mengurangi gerak) |

## Aturan
- Cuplikan antarmuka memakai data contoh; jangan menambahkan testimoni atau angka yang tidak nyata.
- Teks di atas warna nuansa memakai `ink` atau `slate`.
- Halaman publik baru wajib memakai `pageMeta()` dan didaftarkan di `sitemap.ts`.

import type { Metadata } from "next";

export const SITE_URL = (process.env.APP_URL || "https://lamaran.hellobolo.id").replace(/\/$/, "");
export const SITE_NAME = "Lamaran";
export const SITE_DESCRIPTION =
  "Buat surat lamaran kerja berbahasa Indonesia atau Inggris dari CV Anda, lihat skor kecocokan dengan lowongan, dan lacak setiap lamaran.";

export function pageMeta(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: SITE_NAME, locale: "id_ID", type: "website", images: ["/opengraph-image"] },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] },
  };
}

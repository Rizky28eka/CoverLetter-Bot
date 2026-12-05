import type { MetadataRoute } from "next";
import { ARTICLES } from "@/content/articles";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["", "/fitur", "/panduan", "/privasi", "/daftar"].map((path) => ({ url: `${SITE_URL}${path}` })),
    ...ARTICLES.map((a) => ({ url: `${SITE_URL}/panduan/${a.slug}`, lastModified: a.date })),
  ];
}

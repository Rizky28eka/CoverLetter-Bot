import { ArticleCard } from "@/components/ui/article-card";
import { Container, PageHero } from "@/components/ui/section";
import { ARTICLES } from "@/content/articles";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("Panduan Melamar Kerja", "Panduan singkat menulis surat lamaran, menyesuaikan CV, dan mengirim email tindak lanjut.", "/panduan");

export default function Guides() {
  return (
    <>
      <PageHero eyebrow="Panduan" title={<>Melamar dengan lebih <span className="accent">terarah</span></>} />
      <Container className="grid gap-5 pt-10 md:grid-cols-3">{ARTICLES.map((a) => <ArticleCard key={a.slug} article={a} />)}</Container>
    </>
  );
}

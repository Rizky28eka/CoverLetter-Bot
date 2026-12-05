import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/ui/json-ld";
import { Container, PageHero } from "@/components/ui/section";
import { ARTICLES } from "@/content/articles";
import { SITE_NAME, SITE_URL, pageMeta } from "@/lib/site";
import { formatDate } from "@/lib/types";

type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return ARTICLES.find((a) => a.slug === slug);
};

export const dynamicParams = false;
export const generateStaticParams = () => ARTICLES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const a = await find(params);
  return a ? pageMeta(a.title, a.description, `/panduan/${a.slug}`) : {};
}

export default async function ArticlePage({ params }: Props) {
  const a = await find(params);
  if (!a) notFound();
  return (
    <article>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: a.title, description: a.description, datePublished: a.date, inLanguage: "id-ID", mainEntityOfPage: `${SITE_URL}/panduan/${a.slug}`, publisher: { "@type": "Organization", name: SITE_NAME } }} />
      <PageHero eyebrow={formatDate(a.date)} title={a.title}><p className="lead">{a.description}</p></PageHero>
      <Container className="max-w-2xl space-y-8 pt-6">
        {a.sections.map((s) => (
          <section key={s.heading} className="space-y-3">
            <h2>{s.heading}</h2>
            {s.paragraphs.map((p) => <p key={p} className="lead">{p}</p>)}
          </section>
        ))}
        <p><Link href="/panduan" className="textlink">‹ Semua panduan</Link></p>
      </Container>
    </article>
  );
}

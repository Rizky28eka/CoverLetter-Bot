import Link from "next/link";
import type { Article } from "@/content/articles";
import { formatDate } from "@/lib/types";

export function ArticleCard({ article }: { article: Article }) {
  return (
    <Link href={`/panduan/${article.slug}`} className={`reveal tint tint-${article.tone} flex min-h-60 flex-col justify-between gap-6`}>
      <span className="font-display text-2xl leading-snug">{article.title}</span>
      <span className="badge self-start !bg-white">{formatDate(article.date)}</span>
    </Link>
  );
}

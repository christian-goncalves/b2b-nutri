import Link from "next/link";
import { ContentSubcategories } from "@/components/content-subcategories";
import { getContentCategory } from "@/data/content-taxonomy";
import type { ScientificArticlePresentation } from "@/types/scientific-article";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

export function LibraryArticleCard({ article }: { article: ScientificArticlePresentation }) {
  const category = getContentCategory(article.primaryCategory);
  const articlePath = `/biblioteca/artigos/${article.slug}`;

  return (
    <article className="card library-article-card">
      <div className="card__body">
        <p className="card__eyebrow">{category.name}</p>
        <ContentSubcategories category={article.primaryCategory} subcategories={article.subcategories} />
        <h2 className="card__title">
          <Link href={articlePath}>{article.title}</Link>
        </h2>
        <p className="card__desc">{article.summary}</p>
        <p className="library-article-card__meta">
          Atualizado em <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
        </p>
        <p className="card__action"><Link href={articlePath}>Ler artigo</Link></p>
      </div>
    </article>
  );
}

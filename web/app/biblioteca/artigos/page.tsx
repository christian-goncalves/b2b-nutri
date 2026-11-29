import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { LibraryArticleBrowser } from "@/components/library-article-browser";
import { getApprovedArticles } from "@/data/library/articles";
import { getArticlePresentation } from "@/lib/library-browser";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Todos os artigos",
  description: "Explore os artigos da biblioteca científica B2B Nutris. Busque por título, resumo ou tags e filtre por categoria e subcategoria.",
  path: "/biblioteca/artigos",
});

export default function LibraryArticlesPage() {
  const articles = getApprovedArticles().map(getArticlePresentation);

  return (
    <main className="library-page">
      <section className="home-section section--featured" aria-labelledby="articles-title">
        <div className="site-container">
          <Breadcrumbs items={[
            { name: "Início", path: "/" },
            { name: "Biblioteca", path: "/biblioteca" },
            { name: "Todos os artigos", path: "/biblioteca/artigos" },
          ]} />
          <header className="library-intro">
            <p className="section-heading__eyebrow">Biblioteca científica</p>
            <h1 id="articles-title">Todos os artigos</h1>
            <p>Explore os artigos por assunto ou pesquise em títulos, resumos e tags.</p>
          </header>
          <LibraryArticleBrowser articles={articles} />
        </div>
      </section>
    </main>
  );
}

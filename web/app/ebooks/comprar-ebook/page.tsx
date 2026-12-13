import { EbookCatalog } from "@/components/ebook-catalog";
import { ebookCategories, ebooks } from "@/data/home-books";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Escolha e compre seu e-book",
  description: "Encontre e-books de nutrição da B2B Nutris e acesse os links de compra de cada material.",
  path: "/ebooks/comprar-ebook",
});

export default function BuyEbooksPage() {
  return (
    <main className="catalog-page">
      <section className="home-section section--featured" aria-labelledby="catalog-page-title">
        <div className="site-container">
          <div className="catalog-page__intro">
            <p className="section-heading__eyebrow">Biblioteca B2B Nutris</p>
            <h1 id="catalog-page-title">Escolha e compre seu e-book</h1>
            <p>Materiais digitais para apoiar a prática e o raciocínio clínico em nutrição.</p>
          </div>
          <EbookCatalog books={ebooks} categories={ebookCategories} purchaseMode />
        </div>
      </section>
    </main>
  );
}

"use client";

import { useMemo, useState } from "react";
import { BookCard } from "@/components/book-card";
import { getContentCategory, type ContentCategoryId } from "@/data/content-taxonomy";
import type { HomeBook } from "@/types/home-book";

type EbookCatalogProps = {
  books: HomeBook[];
  categories: ContentCategoryId[];
  purchaseMode?: boolean;
};

export function EbookCatalog({ books, categories, purchaseMode = false }: EbookCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<ContentCategoryId | "Todos">("Todos");
  const visibleBooks = useMemo(
    () => selectedCategory === "Todos" ? books : books.filter((book) => book.category === selectedCategory),
    [books, selectedCategory],
  );

  return (
    <div className="catalog-browser">
      <div className="category-filter" role="group" aria-label="Filtrar e-books por categoria">
        {["Todos" as const, ...categories].map((category) => (
          <button
            key={category}
            className="category-filter__button"
            type="button"
            aria-pressed={selectedCategory === category}
            onClick={() => setSelectedCategory(category)}
            onFocus={(event) => event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" })}
          >
            {category === "Todos" ? "Todos" : getContentCategory(category).name}
          </button>
        ))}
      </div>
      {visibleBooks.length > 0 ? (
        <div className="book-grid">
          {visibleBooks.map((book) => (
            <BookCard key={book.id} book={book} headingLevel="h2" purchaseMode={purchaseMode} />
          ))}
        </div>
      ) : (
        <p className="catalog-browser__empty">Ainda não há materiais publicados nesta categoria.</p>
      )}
    </div>
  );
}

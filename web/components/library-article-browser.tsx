"use client";

import { useId, useState } from "react";
import { LibraryArticleCard } from "@/components/library-article-card";
import { contentTaxonomy, type ContentCategoryId, type ContentSubcategoryId } from "@/data/content-taxonomy";
import {
  browseLibraryArticles, changeLibraryCategory, createLibraryFilters, getAvailableArticleSubcategories,
  type LibrarySort,
} from "@/lib/library-browser";
import type { ScientificArticlePresentation } from "@/types/scientific-article";

type LibraryArticleBrowserProps = {
  articles: ScientificArticlePresentation[];
  fixedCategory?: ContentCategoryId;
};

export function LibraryArticleBrowser({ articles, fixedCategory }: LibraryArticleBrowserProps) {
  const filterId = useId();
  const [filters, setFilters] = useState(() => createLibraryFilters(fixedCategory));
  const category = fixedCategory ?? filters.category;
  const options = getAvailableArticleSubcategories(articles, category);
  const visibleArticles = browseLibraryArticles(articles, filters, fixedCategory);
  const hasFilters = Boolean(filters.query || filters.subcategory || filters.sort !== "recent" || (!fixedCategory && filters.category));
  const emptyCategory = fixedCategory && !articles.some((article) => article.primaryCategory === fixedCategory);

  return (
    <div className="library-article-browser">
      <div className={`library-article-browser__filters${fixedCategory ? "" : " library-article-browser__filters--general"}`}>
        {!fixedCategory && (
          <>
            <div className="library-article-browser__field library-article-browser__field--search" role="search" aria-label="Busca na biblioteca">
              <label htmlFor={`${filterId}-search`}>Buscar artigos</label>
              <input
                id={`${filterId}-search`}
                className="control"
                type="search"
                placeholder="Título, resumo ou tags"
                value={filters.query}
                onChange={(event) => setFilters({ ...filters, query: event.target.value })}
              />
            </div>
            <div className="library-article-browser__field">
              <label htmlFor={`${filterId}-category`}>Categoria</label>
              <select
                id={`${filterId}-category`}
                className="control"
                value={filters.category}
                onChange={(event) => setFilters(changeLibraryCategory(filters, event.target.value as ContentCategoryId | ""))}
              >
                <option value="">Todas as categorias</option>
                {contentTaxonomy.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            </div>
          </>
        )}
        <div className="library-article-browser__field">
          <label htmlFor={`${filterId}-subcategory`}>Subcategoria</label>
          <select
            id={`${filterId}-subcategory`}
            className="control"
            value={filters.subcategory}
            disabled={options.length === 0}
            onChange={(event) => setFilters({ ...filters, subcategory: event.target.value as ContentSubcategoryId | "" })}
          >
            <option value="">{!fixedCategory && !category ? "Selecione uma categoria" : "Todas as subcategorias"}</option>
            {options.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </div>
        {!fixedCategory && (
          <div className="library-article-browser__field">
            <label htmlFor={`${filterId}-sort`}>Ordenar por</label>
            <select
              id={`${filterId}-sort`}
              className="control"
              value={filters.sort}
              onChange={(event) => setFilters({ ...filters, sort: event.target.value as LibrarySort })}
            >
              <option value="recent">Mais recentes</option>
              <option value="title">Título A-Z</option>
              <option value="category">Categoria</option>
            </select>
          </div>
        )}
        <button className="btn btn--outline" type="button" disabled={!hasFilters} onClick={() => setFilters(createLibraryFilters(fixedCategory))}>
          {fixedCategory ? "Limpar filtro" : "Limpar filtros"}
        </button>
      </div>
      <p className="library-article-browser__count" role="status" aria-live="polite" aria-atomic="true">
        {visibleArticles.length} {visibleArticles.length === 1 ? "artigo" : "artigos"}
      </p>
      {visibleArticles.length > 0 ? (
        <div className="library-article-grid">
          {visibleArticles.map((article) => <LibraryArticleCard key={article.id} article={article} />)}
        </div>
      ) : (
        <p className="empty-state">
          {emptyCategory
            ? "Ainda não há artigos aprovados neste tema. Conteúdos serão listados aqui após revisão editorial."
            : "Nenhum artigo encontrado. Tente outra busca ou limpe os filtros."}
        </p>
      )}
    </div>
  );
}

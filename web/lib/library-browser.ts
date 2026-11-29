import { getContentCategory, type ContentCategoryId, type ContentSubcategoryId } from "@/data/content-taxonomy";
import type { ScientificArticle, ScientificArticlePresentation } from "@/types/scientific-article";

export type LibrarySort = "recent" | "title" | "category";

export type LibraryFilters = {
  query: string;
  category: ContentCategoryId | "";
  subcategory: ContentSubcategoryId | "";
  sort: LibrarySort;
};

const collator = new Intl.Collator("pt-BR", { sensitivity: "base" });

export function createLibraryFilters(fixedCategory?: ContentCategoryId): LibraryFilters {
  return { query: "", category: fixedCategory ?? "", subcategory: "", sort: "recent" };
}

export function changeLibraryCategory(filters: LibraryFilters, category: LibraryFilters["category"]): LibraryFilters {
  const compatible = category && getContentCategory(category).subcategories.some(({ id }) => id === filters.subcategory);
  return { ...filters, category, subcategory: compatible ? filters.subcategory : "" };
}

export function getAvailableArticleSubcategories(articles: readonly ScientificArticlePresentation[], category: LibraryFilters["category"]) {
  if (!category) return [];
  return getContentCategory(category).subcategories.filter(({ id }) => articles.some((article) =>
    article.primaryCategory === category && article.subcategories.includes(id),
  ));
}

function normalizeSearch(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("pt-BR");
}

function compareTitles(a: ScientificArticlePresentation, b: ScientificArticlePresentation) {
  return collator.compare(a.title, b.title) || collator.compare(a.slug, b.slug);
}

export function browseLibraryArticles(articles: readonly ScientificArticlePresentation[], filters: LibraryFilters, fixedCategory?: ContentCategoryId) {
  const category = fixedCategory ?? filters.category;
  const terms = normalizeSearch(filters.query).trim().split(/\s+/).filter(Boolean);
  return articles.filter((article) => {
    if (category && article.primaryCategory !== category) return false;
    if (filters.subcategory && !article.subcategories.includes(filters.subcategory)) return false;
    const searchable = normalizeSearch([article.title, article.summary, ...article.tags].join(" "));
    return terms.every((term) => searchable.includes(term));
  }).sort((a, b) => {
    if (filters.sort === "title") return compareTitles(a, b);
    if (filters.sort === "category") {
      return collator.compare(getContentCategory(a.primaryCategory).name, getContentCategory(b.primaryCategory).name) || compareTitles(a, b);
    }
    return b.publishedAt.localeCompare(a.publishedAt) || compareTitles(a, b);
  });
}

export function getArticlePresentation({
  id, slug, title, summary, primaryCategory, subcategories, tags, publishedAt, updatedAt,
}: ScientificArticle): ScientificArticlePresentation {
  return { id, slug, title, summary, primaryCategory, subcategories: [...subcategories], tags: [...tags], publishedAt, updatedAt };
}

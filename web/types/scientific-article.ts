import type { MDXContent } from "mdx/types";
import type { LibraryCategorySlug } from "@/data/library/categories";
import type { ContentClassification } from "@/data/content-taxonomy";

export type ScientificReference = {
  title: string;
  citation: string;
  url?: string;
};

export type ScientificReviewer = {
  name: string;
  qualification?: string;
  crn?: string;
};

export type ScientificArticle = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  seoTitle?: string;
  seoDescription?: string;
  seoTitleIsAbsolute?: boolean;
  primaryCategory: LibraryCategorySlug;
  subcategories: ContentClassification["subcategories"];
  tags: string[];
  primaryProductSlug: string;
  relatedProductSlugs: string[];
  editorialAuthor: "B2B Nutris";
  reviewer?: ScientificReviewer;
  scientificReferences: ScientificReference[];
  version: string;
  reviewedAt: string;
  publishedAt: string;
  updatedAt: string;
  editorialStatus: "approved";
  content: MDXContent;
};

export type ScientificArticlePresentation = Pick<ScientificArticle,
  "id" | "slug" | "title" | "summary" | "primaryCategory" | "subcategories" |
  "tags" | "publishedAt" | "updatedAt"
>;

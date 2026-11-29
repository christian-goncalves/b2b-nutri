import { contentTaxonomy, type ContentCategoryId } from "../content-taxonomy";

export type LibraryCategorySlug = ContentCategoryId;

export type LibraryCategory = {
  slug: LibraryCategorySlug;
  title: string;
  description: string;
  relatedProductSlugs: string[];
};

const categoryDetails: Record<LibraryCategorySlug, Pick<LibraryCategory, "description" | "relatedProductSlugs">> = {
  "comportamento-alimentar": {
    description: "Conteúdos sobre escuta, contexto e investigação do comportamento alimentar na prática nutricional.",
    relatedProductSlugs: ["o-olhar-comportamental-na-consulta-nutricional", "por-tras-do-comportamento-alimentar"],
  },
  "nutrientes-e-metabolismo": {
    description: "Conteúdos de referência sobre nutrientes, bioquímica e metabolismo para estudo e consulta profissional.",
    relatedProductSlugs: ["guia-visual-das-vitaminas", "minerais"],
  },
  "suplementacao-nutricional": {
    description: "Conteúdos sobre avaliação, evidências e acompanhamento de estratégias de suplementação.",
    relatedProductSlugs: ["guia-pratico-de-suplementacao-na-pratica-clinica"],
  },
  "pratica-e-raciocinio-clinico": {
    description: "Conteúdos para organizar escuta, raciocínio clínico e condutas em nutrição.",
    relatedProductSlugs: ["da-escuta-a-conduta", "o-olhar-comportamental-na-consulta-nutricional"],
  },
  "nutricao-e-condicoes-de-saude": {
    description: "Conteúdos sobre nutrição e condições de saúde para estudo e prática profissional.",
    relatedProductSlugs: [],
  },
  "gestao-e-desenvolvimento-profissional": {
    description: "Conteúdos sobre formação, ferramentas e organização da prática profissional.",
    relatedProductSlugs: [],
  },
};

export const libraryCategories: LibraryCategory[] = contentTaxonomy.map(({ id, name }) => ({
  slug: id,
  title: name,
  ...categoryDetails[id],
}));

export function getLibraryCategory(slug: string) {
  return libraryCategories.find((category) => category.slug === slug);
}

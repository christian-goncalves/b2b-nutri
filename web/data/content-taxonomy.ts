export const contentTaxonomy = [
  {
    id: "comportamento-alimentar", name: "Comportamento alimentar",
    subcategories: [
      { id: "neurociencia-do-comer", name: "Neurociência do comer" },
      { id: "mindful-eating", name: "Mindful eating" },
      { id: "fome-e-saciedade", name: "Fome e saciedade" },
      { id: "habitos-alimentares", name: "Hábitos alimentares" },
      { id: "regulacao-emocional", name: "Regulação emocional" },
      { id: "aplicacao-clinica", name: "Aplicação clínica" },
      { id: "mecanismos-do-comportamento", name: "Mecanismos do comportamento" },
    ],
  },
  {
    id: "nutrientes-e-metabolismo", name: "Nutrientes e metabolismo",
    subcategories: [
      { id: "vitaminas", name: "Vitaminas" },
      { id: "minerais", name: "Minerais" },
      { id: "macronutrientes", name: "Macronutrientes" },
      { id: "bioquimica-e-metabolismo", name: "Bioquímica e metabolismo" },
    ],
  },
  {
    id: "suplementacao-nutricional", name: "Suplementação nutricional",
    subcategories: [
      { id: "evidencias-cientificas", name: "Evidências científicas" },
      { id: "aplicacoes-clinicas", name: "Aplicações clínicas" },
      { id: "interacoes-e-contraindicacoes", name: "Interações e contraindicações" },
    ],
  },
  {
    id: "pratica-e-raciocinio-clinico", name: "Prática e raciocínio clínico",
    subcategories: [
      { id: "anamnese", name: "Anamnese" },
      { id: "avaliacao-nutricional", name: "Avaliação nutricional" },
      { id: "exames-laboratoriais", name: "Exames laboratoriais" },
      { id: "conduta-nutricional", name: "Conduta nutricional" },
      { id: "acompanhamento", name: "Acompanhamento" },
      { id: "pre-atendimento", name: "Pré-atendimento" },
    ],
  },
  {
    id: "nutricao-e-condicoes-de-saude", name: "Nutrição e condições de saúde",
    subcategories: [
      { id: "saude-intestinal", name: "Saúde intestinal" },
      { id: "saude-da-mulher", name: "Saúde da mulher" },
      { id: "saude-metabolica", name: "Saúde metabólica" },
      { id: "obesidade", name: "Obesidade" },
      { id: "nutricao-esportiva", name: "Nutrição esportiva" },
    ],
  },
  {
    id: "gestao-e-desenvolvimento-profissional", name: "Gestão e desenvolvimento profissional",
    subcategories: [
      { id: "cursos-e-formacao", name: "Cursos e formação" },
      { id: "ferramentas-digitais", name: "Ferramentas digitais" },
      { id: "gestao-de-consultorio", name: "Gestão de consultório" },
      { id: "marketing-profissional", name: "Marketing profissional" },
      { id: "organizacao-e-produtividade", name: "Organização e produtividade" },
    ],
  },
] as const;

export type ContentCategoryId = (typeof contentTaxonomy)[number]["id"];
export type ContentSubcategoryId = (typeof contentTaxonomy)[number]["subcategories"][number]["id"];
export type ContentClassification = {
  category: ContentCategoryId;
  subcategories: readonly [ContentSubcategoryId, ...ContentSubcategoryId[]];
};

export function getContentCategory(id: ContentCategoryId) {
  return contentTaxonomy.find((category) => category.id === id)!;
}

import { contentTaxonomy, type ContentClassification } from "../data/content-taxonomy";

export function validateContentClassification(value: unknown): asserts value is ContentClassification {
  if (!value || typeof value !== "object" || !("category" in value) || !("subcategories" in value)) {
    throw new Error("Classificação editorial ausente ou inválida.");
  }
  const category = contentTaxonomy.find((item) => item.id === value.category);
  if (!category) throw new Error(`Categoria editorial desconhecida: ${String(value.category)}`);
  const subcategories = value.subcategories;
  if (!Array.isArray(subcategories) || subcategories.length === 0) {
    throw new Error(`Subcategorias obrigatórias: ${category.id}`);
  }
  if (new Set(subcategories).size !== subcategories.length) {
    throw new Error(`Subcategoria repetida: ${category.id}`);
  }
  for (const id of subcategories) {
    if (!category.subcategories.some((item) => item.id === id)) {
      throw new Error(`Subcategoria inválida para ${category.id}: ${String(id)}`);
    }
  }
}

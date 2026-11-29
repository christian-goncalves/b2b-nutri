import { getContentCategory, type ContentClassification } from "@/data/content-taxonomy";

export function ContentSubcategories({ category, subcategories }: ContentClassification) {
  const names = getContentCategory(category).subcategories.filter(({ id }) => subcategories.includes(id));

  return (
    <ul className="content-subcategories" aria-label="Subcategorias">
      {names.map(({ id, name }) => <li key={id}>{name}</li>)}
    </ul>
  );
}

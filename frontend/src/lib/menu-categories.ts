export function menuCategoryLabel(category: string) {
  const label = category.trim().toLocaleLowerCase("es-AR");
  return label.charAt(0).toLocaleUpperCase("es-AR") + label.slice(1);
}

export function visibleMenuCategories(categories: string[], selected: string | null) {
  return selected === null ? categories : categories.filter((category) => category === selected);
}

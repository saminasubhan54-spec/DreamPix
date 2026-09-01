export function getTranslatedCategory(categoryName: string, t: (key: string) => string): string {
  if (!categoryName) return '';
  const slug = categoryName.toLowerCase().trim().replace(/[\s&]+/g, '-').replace(/[^a-z0-9-]/g, '');
  const key1 = `categoryNames.${slug}`;
  const val1 = t(key1);
  if (val1 && val1 !== key1) return val1;

  const key2 = `categoryNames.${categoryName.toLowerCase().trim()}`;
  const val2 = t(key2);
  if (val2 && val2 !== key2) return val2;

  return categoryName;
}

export function getTranslatedCategoryDescription(description: string | null | undefined, categoryName: string, t: (key: string) => string): string {
  if (!categoryName) return description || '';
  const slug = categoryName.toLowerCase().trim().replace(/[\s&]+/g, '-').replace(/[^a-z0-9-]/g, '');
  const key = `categoryDescriptions.${slug}`;
  const val = t(key);
  if (val && val !== key) return val;
  return description || '';
}

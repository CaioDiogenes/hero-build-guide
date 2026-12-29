interface Named {
  name: string;
}

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function includesText(search: string, texts: (string | undefined)[]): boolean {
  return normalizeText(texts.filter(Boolean).join(' ')).includes(normalizeText(search));
}

export function compareNames(first: Named, second: Named): number {
  return first.name.localeCompare(second.name);
}

export function rankByName<T extends Named>(items: T[], search: string): T[] {
  const term = normalizeText(search);
  const startsLater = (item: T) => Number(!normalizeText(item.name).startsWith(term));

  return [...items].sort(
    (first, second) => startsLater(first) - startsLater(second) || compareNames(first, second),
  );
}

export function includesText(search: string, texts: string[]): boolean {
  return texts.join(' ').toLowerCase().includes(search.trim().toLowerCase());
}

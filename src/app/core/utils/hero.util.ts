import { Hero } from '../models/hero.model';

export function withoutPlaceholders(hero: Hero): Hero {
  return hero.placement?.trim() === '-' ? { ...hero, placement: undefined } : hero;
}

export function isSameData(first: unknown, second: unknown): boolean {
  return JSON.stringify(first, sortKeys) === JSON.stringify(second, sortKeys);
}

function sortKeys(_: string, value: unknown): unknown {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(
        Object.entries(value).sort(([first], [second]) => first.localeCompare(second)),
      )
    : value;
}

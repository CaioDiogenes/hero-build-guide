import HERO_FIELDS from '../constants/hero-fields.json';
import { Hero } from '../models/hero.model';

const DATE_FORMAT = new Intl.DateTimeFormat('en-CA');

export function today(): string {
  return DATE_FORMAT.format(new Date());
}

export function changedFields(
  previous: Record<string, unknown>,
  next: Record<string, unknown>,
): string[] {
  return HERO_FIELDS.filter((field) => !isSameData(previous[field], next[field]));
}

export function restoredHero(current: Hero, previous: Record<string, unknown>): Hero {
  const known = Object.fromEntries(
    Object.entries(previous).filter(([field]) => HERO_FIELDS.includes(field)),
  ) as unknown as Hero;
  const { id, slug, addedAt, hidden } = current;

  return withoutPlaceholders({ ...known, id, slug, addedAt, hidden });
}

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

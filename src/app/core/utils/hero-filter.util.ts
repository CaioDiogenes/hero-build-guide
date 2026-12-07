import { ParamMap } from '@angular/router';

import {
  HERO_FACTION_OPTIONS,
  HERO_TIER_OPTIONS,
  HERO_TYPE_OPTIONS,
  SelectOption,
} from '../constants/hero-options';
import { HeroFilterState, HeroSortOption } from '../models/hero-filter.model';
import { Hero } from '../models/hero.model';

export const DEFAULT_HERO_FILTERS: HeroFilterState = {
  search: '',
  faction: '',
  tier: '',
  type: '',
  sort: 'name-asc',
};

export const HERO_SORT_OPTIONS: SelectOption<HeroSortOption>[] = [
  { value: 'name-asc', label: 'Name: A–Z' },
  { value: 'name-desc', label: 'Name: Z–A' },
  { value: 'tier-high', label: 'Highest tier' },
  { value: 'tier-low', label: 'Lowest tier' },
];

const TIER_RANK = new Map(HERO_TIER_OPTIONS.map(({ value }, index) => [value, index]));

const byName = (first: Hero, second: Hero) => first.name.localeCompare(second.name);
const byTier = (first: Hero, second: Hero) =>
  (TIER_RANK.get(first.tier) ?? 0) - (TIER_RANK.get(second.tier) ?? 0);

const COMPARATORS: Record<HeroSortOption, (first: Hero, second: Hero) => number> = {
  'name-asc': byName,
  'name-desc': (first, second) => byName(second, first),
  'tier-high': (first, second) => byTier(first, second) || byName(first, second),
  'tier-low': (first, second) => byTier(second, first) || byName(first, second),
};

export function parseHeroFilters(params: ParamMap): HeroFilterState {
  return {
    search: params.get('search') ?? '',
    faction: knownValue(HERO_FACTION_OPTIONS, params.get('faction')) ?? '',
    tier: knownValue(HERO_TIER_OPTIONS, params.get('tier')) ?? '',
    type: knownValue(HERO_TYPE_OPTIONS, params.get('type')) ?? '',
    sort: knownValue(HERO_SORT_OPTIONS, params.get('sort')) ?? DEFAULT_HERO_FILTERS.sort,
  };
}

export function filterHeroes(heroes: Hero[], filters: HeroFilterState): Hero[] {
  const search = filters.search.trim().toLowerCase();

  return heroes
    .filter(
      (hero) =>
        (!search ||
          hero.name.toLowerCase().includes(search) ||
          hero.title?.toLowerCase().includes(search)) &&
        (!filters.faction || hero.faction === filters.faction) &&
        (!filters.tier || hero.tier === filters.tier) &&
        (!filters.type || hero.types.includes(filters.type)),
    )
    .sort(COMPARATORS[filters.sort]);
}

export function isSameHeroFilters(first: HeroFilterState, second: HeroFilterState): boolean {
  return (Object.keys(DEFAULT_HERO_FILTERS) as (keyof HeroFilterState)[]).every(
    (key) => first[key] === second[key],
  );
}

function knownValue<T extends string>(options: SelectOption<T>[], value: string | null) {
  return options.find((option) => option.value === value)?.value;
}

import { convertToParamMap } from '@angular/router';

import { Hero } from '../models/hero.model';
import { DEFAULT_HERO_FILTERS, filterHeroes, parseHeroFilters } from './hero-filter.util';

describe('hero filters', () => {
  const hero = (name: string, tier: Hero['tier'], faction: Hero['faction']) =>
    ({ name, tier, faction, types: ['Tank'] }) as Hero;
  const heroes = [hero('Zeus', 'S+', 'god'), hero('Anna', 'B', 'dark'), hero('Maple', 'S', 'god')];
  const names = (filters: Partial<typeof DEFAULT_HERO_FILTERS>) =>
    filterHeroes(heroes, { ...DEFAULT_HERO_FILTERS, ...filters }).map(({ name }) => name);

  it('reads known values from the URL and ignores unknown ones', () => {
    const params = convertToParamMap({ search: 'an', tier: 'S+', faction: 'nope', sort: 'nope' });

    expect(parseHeroFilters(params)).toEqual({ ...DEFAULT_HERO_FILTERS, search: 'an', tier: 'S+' });
  });

  it('filters by search and faction', () => {
    expect(names({ search: ' ANN ' })).toEqual(['Anna']);
    expect(names({ faction: 'god' })).toEqual(['Maple', 'Zeus']);
  });

  it('sorts by name and tier', () => {
    expect(names({ sort: 'name-desc' })).toEqual(['Zeus', 'Maple', 'Anna']);
    expect(names({ sort: 'tier-high' })).toEqual(['Zeus', 'Maple', 'Anna']);
    expect(names({ sort: 'tier-low' })).toEqual(['Anna', 'Maple', 'Zeus']);
  });
});

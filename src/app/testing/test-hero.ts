import { Hero } from '../core/models/hero.model';

export function createTestHero(changes: Partial<Hero> = {}): Hero {
  const slug = changes.slug ?? 'anna';

  return {
    id: slug,
    slug,
    name: 'Anna',
    faction: 'dark',
    types: ['DPS'],
    tier: 'S',
    minimumExclusiveEquipment: 10,
    statFocus: ['Attack'],
    stigmataFourSet: ['Blood Pact'],
    stigmataTwoSet: [],
    collections: [],
    artifacts: ['Pit Spear'],
    generalTalentsPvp: [],
    gems: [],
    gemTalents: [],
    ...changes,
  };
}

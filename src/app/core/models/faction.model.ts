export type HeroFaction = 'superman' | 'technology' | 'dark' | 'nature' | 'god' | 'universe';

export interface Faction {
  id: HeroFaction;
  slug: HeroFaction;
  name: string;
  shortName: string;
  description: string;
  /** In-game faction emblem, relative to the app base — resolve via AppPathService. */
  icon: string;
}

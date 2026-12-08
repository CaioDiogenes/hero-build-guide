import { Faction, HeroFaction } from '../models/faction.model';
import heroTaxonomy from './hero-taxonomy.json';

export const FACTIONS: Faction[] = heroTaxonomy.factions.map((slug) => {
  const faction = slug as HeroFaction;
  const shortName = slug.charAt(0).toUpperCase() + slug.slice(1);

  return {
    id: faction,
    slug: faction,
    name: `${shortName} Faction`,
    shortName,
    description: `Browse heroes and recommended builds from the ${shortName} faction.`,
    icon: `data/assets/factions/${faction}.webp`,
  };
});

export interface FactionNavigationItem {
  id: HeroFaction;
  label: string;
  route: string;
}

export const FACTION_NAVIGATION: FactionNavigationItem[] = FACTIONS.map((faction) => ({
  id: faction.id,
  label: faction.shortName,
  route: `/factions/${faction.slug}`,
}));

const FACTIONS_BY_ID = new Map(FACTIONS.map((faction) => [faction.id, faction]));

export function getFaction(id: HeroFaction): Faction {
  return FACTIONS_BY_ID.get(id)!;
}

export function getFactionBySlug(slug: string): Faction | undefined {
  return FACTIONS.find((faction) => faction.slug === slug);
}

import { HeroFaction } from './faction.model';
import { HeroTier } from './hero.model';

export const A_HERO_SLUG_PREFIX = 'a-hero:';

export interface DraftHero {
  slug: string;
  name: string;
  kind: 'hero' | 'a-hero';
  faction?: HeroFaction;
  tier?: HeroTier;
  artifacts: string[];
  imageUrl?: string;
}

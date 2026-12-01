import { HeroFaction } from './faction.model';
import { HeroTier } from './hero.model';

/** Prefix for A-hero ids in drafts, so they can never collide with a regular hero slug. */
export const A_HERO_SLUG_PREFIX = 'a-hero:';

// Anything that can be placed on the match draft board: a regular hero (Firestore
// `heroes`) or an A-hero from the A-Hero PVE guide (public/data/guide/a-hero-pve.json).
// A-heroes have no faction/tier/recommended artifacts in our data, so those are optional.
export interface DraftHero {
  /** Stored in DraftSlot.hero: the hero slug, or `a-hero:<id>` for A-heroes. */
  slug: string;
  name: string;
  kind: 'hero' | 'a-hero';
  faction?: HeroFaction;
  tier?: HeroTier;
  /** Recommended artifacts, listed first in the equipment picker. */
  artifacts: string[];
  /** Resolved portrait URL, if there is art for this hero. */
  imageUrl?: string;
}

import { Hero } from './hero.model';
import { ItemType, SavedItem } from './item.model';
import { Lineup } from './lineup.model';

export interface ContentSnapshot {
  heroes: Hero[];
  lineups: Lineup[];
  items: Record<ItemType, SavedItem[]>;
}

export interface Content<T> {
  docs: T[];
  live: boolean;
}

import { Hero } from '../models/hero.model';
import { ItemType } from '../models/item.model';

export interface ItemTypeInfo {
  id: ItemType;
  label: string;
  singular: string;
  namesOf: (hero: Hero) => string[];
}

export const ITEM_TYPES: Record<ItemType, ItemTypeInfo> = {
  stigmata: {
    id: 'stigmata',
    label: 'Stigmata',
    singular: 'stigma',
    namesOf: (hero) => [...hero.stigmataFourSet, ...hero.stigmataTwoSet],
  },
  artifacts: {
    id: 'artifacts',
    label: 'Artifacts',
    singular: 'artifact',
    namesOf: (hero) => hero.artifacts,
  },
  collections: {
    id: 'collections',
    label: 'Collections',
    singular: 'collection',
    namesOf: (hero) => hero.collections,
  },
  gems: { id: 'gems', label: 'Gems', singular: 'gem', namesOf: (hero) => hero.gems },
};

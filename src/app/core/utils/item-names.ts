import { Signal, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';

import { ITEM_TYPES } from '../constants/item-types';
import { EQUIPMENT_COSTS } from '../constants/upgrade-costs';
import { ItemType } from '../models/item.model';
import { HeroService } from '../services/hero.service';
import { ItemService } from '../services/item.service';

const WEAPONS = Object.values(EQUIPMENT_COSTS).flatMap(({ weapons }) => weapons);

export function injectItemNames(type: ItemType): Signal<string[]> {
  const saved = inject(ItemService).saved[type];
  const inUse = toSignal(
    inject(HeroService)
      .getDistinctValues(ITEM_TYPES[type].namesOf)
      .pipe(catchError(() => of([] as string[]))),
    { initialValue: [] as string[] },
  );

  return computed(() =>
    [
      ...new Set([
        ...inUse(),
        ...saved().map(({ name }) => name),
        ...(type === 'artifacts' ? WEAPONS : []),
      ]),
    ].sort((first, second) => first.localeCompare(second)),
  );
}

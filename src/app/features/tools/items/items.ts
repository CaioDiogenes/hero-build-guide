import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';

import { ITEM_TYPES } from '../../../core/constants/item-types';
import { Hero } from '../../../core/models/hero.model';
import { ItemType } from '../../../core/models/item.model';
import { AuthService } from '../../../core/services/auth.service';
import { HeroService } from '../../../core/services/hero.service';
import { ItemImageService } from '../../../core/services/item-image.service';
import { injectItemNames } from '../../../core/utils/item-names';
import { ItemEditor } from '../../../shared/components/item-editor/item-editor';
import { Modal } from '../../../shared/components/modal/modal';
import { ToolsTabs } from '../tools-tabs/tools-tabs';
import { ItemCard } from './item-card/item-card';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-items',
  imports: [ItemCard, ItemEditor, Modal, ToolsTabs],
  templateUrl: './items.html',
  styleUrl: './items.scss',
})
export class Items {
  private readonly images = inject(ItemImageService);

  readonly isEditor = toSignal(inject(AuthService).isEditor$, { initialValue: false });
  readonly types = Object.values(ITEM_TYPES);

  readonly type = signal<ItemType>('stigmata');
  readonly query = signal('');
  readonly editing = signal<{ name?: string; image?: string } | null>(null);

  readonly info = computed(() => ITEM_TYPES[this.type()]);

  private readonly heroes = toSignal(
    inject(HeroService)
      .getHeroes()
      .pipe(catchError(() => of([] as Hero[]))),
    { initialValue: [] as Hero[] },
  );

  private readonly allNames = {
    stigmata: injectItemNames('stigmata'),
    artifacts: injectItemNames('artifacts'),
    collections: injectItemNames('collections'),
    gems: injectItemNames('gems'),
  };

  readonly names = computed(() => this.allNames[this.type()]());

  readonly items = computed(() => {
    const type = this.type();
    const { namesOf } = this.info();
    const query = this.query().trim().toLowerCase();
    const counts = new Map<string, number>();

    for (const hero of this.heroes()) {
      for (const name of new Set(namesOf(hero))) {
        counts.set(name, (counts.get(name) ?? 0) + 1);
      }
    }

    return this.names()
      .filter((name) => name.toLowerCase().includes(query))
      .map((name) => ({
        name,
        image: this.images.getImageUrl(type, name),
        heroCount: counts.get(name) ?? 0,
      }));
  });
}

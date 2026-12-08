import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of } from 'rxjs';

import { EQUIPMENT_COSTS, EquipmentType } from '../../core/constants/upgrade-costs';
import { HeroImageService } from '../../core/services/hero-image.service';
import { HeroService } from '../../core/services/hero.service';
import { ItemImageService } from '../../core/services/item-image.service';
import { storedSignal } from '../../core/utils/stored-signal';
import { crystalsPerCopy } from '../../core/utils/upgrade-cost.util';
import { StatusMessage } from '../../shared/components/status-message/status-message';
import { AwakeningCalculator } from './awakening-calculator/awakening-calculator';
import { EquipmentCalculator } from './equipment-calculator/equipment-calculator';
import { ItemSearch, ToolItem } from './item-search/item-search';
import { ToolsTabs } from './tools-tabs/tools-tabs';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tools',
  imports: [AwakeningCalculator, EquipmentCalculator, ItemSearch, StatusMessage, ToolsTabs],
  templateUrl: './tools.html',
  styleUrl: './tools.scss',
})
export class Tools {
  private readonly itemImages = inject(ItemImageService);
  private readonly heroImages = inject(HeroImageService);

  readonly weapons = computed(() =>
    (Object.keys(EQUIPMENT_COSTS) as EquipmentType[]).flatMap((type) =>
      EQUIPMENT_COSTS[type].weapons.map((name): ToolItem => ({
        id: name,
        name,
        type,
        label: `${EQUIPMENT_COSTS[type].label} weapon`,
        image: this.itemImages.getImageUrl('artifacts', name),
      })),
    ),
  );

  readonly heroes = toSignal(
    inject(HeroService)
      .getHeroes()
      .pipe(
        map((heroes): ToolItem[] | null =>
          heroes.map((hero) => ({
            id: hero.slug,
            name: hero.name,
            type: 'hero',
            label: 'Hero',
            image: this.heroImages.getImageUrl(hero.slug),
            crystals: crystalsPerCopy(hero),
          })),
        ),
        catchError(() => of(null)),
      ),
  );

  readonly items = computed(() => [...(this.heroes() ?? []), ...this.weapons()]);

  private readonly selection = storedSignal('hbg-tools-selection', { id: null as string | null });

  readonly selected = computed(() => this.items().find((item) => item.id === this.selection().id));

  select(item: ToolItem): void {
    this.selection.set({ id: item.id });
  }

  clear(): void {
    this.selection.set({ id: null });
  }
}

import { CdkDrag, CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';
import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';

import { FACTIONS } from '../../../core/constants/factions';
import { HeroFaction } from '../../../core/models/faction.model';
import { DraftHero } from '../../../core/models/draft-hero.model';
import { HeroTier } from '../../../core/models/hero.model';
import { Formation } from '../../../core/models/lineup.model';
import { FactionIcon } from '../../../shared/components/faction-icon/faction-icon';
import { DraftHeroCard } from '../draft-hero-card/draft-hero-card';
import { DragPayload, DropTarget, SlotRef } from '../match-draft.types';

const TIER_ORDER: Record<HeroTier, number> = { 'S+': 0, S: 1, A: 2, B: 3 };
const UNRANKED = 4;

export type RosterFilter = HeroFaction | 'a-hero' | '';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-draft-roster',
  imports: [CdkDropList, CdkDrag, DraftHeroCard, FactionIcon],
  templateUrl: './draft-roster.html',
  styleUrl: './draft-roster.scss',
})
export class DraftRoster {
  readonly heroes = input.required<DraftHero[]>();
  readonly placed = input<Formation>([]);

  readonly picked = output<DraftHero>();
  readonly returned = output<SlotRef>();

  readonly factions = FACTIONS;
  readonly dropTarget: DropTarget = 'roster';

  readonly faction = signal<RosterFilter>('');
  readonly search = signal('');

  readonly visibleHeroes = computed(() => {
    const faction = this.faction();
    const term = this.search().trim().toLowerCase();

    return this.heroes()
      .filter(
        (hero) =>
          !faction || (faction === 'a-hero' ? hero.kind === 'a-hero' : hero.faction === faction),
      )
      .filter((hero) => !term || hero.name.toLowerCase().includes(term))
      .sort(
        (first, second) =>
          (first.tier ? TIER_ORDER[first.tier] : UNRANKED) -
            (second.tier ? TIER_ORDER[second.tier] : UNRANKED) ||
          first.name.localeCompare(second.name),
      );
  });

  isPlaced(slug: string): boolean {
    return this.placed().some((slot) => slot?.hero === slug);
  }

  onDrop(event: CdkDragDrop<DropTarget, DropTarget, DragPayload>): void {
    const { from } = event.item.data;

    if (from) {
      this.returned.emit(from);
    }
  }
}

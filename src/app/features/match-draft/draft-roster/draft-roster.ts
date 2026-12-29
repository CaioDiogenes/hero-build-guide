import { CdkDrag, CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';
import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';

import { FACTIONS } from '../../../core/constants/factions';
import { TIER_RANK } from '../../../core/constants/hero-options';
import { compareNames, includesText } from '../../../core/utils/text-search.util';
import { HeroFaction } from '../../../core/models/faction.model';
import { DraftHero } from '../../../core/models/draft-hero.model';
import { Formation } from '../../../core/models/lineup.model';
import { FactionIcon } from '../../../shared/components/faction-icon/faction-icon';
import { DraftHeroCard } from '../draft-hero-card/draft-hero-card';
import { DragPayload, SlotRef } from '../match-draft.types';

const UNRANKED = TIER_RANK.size;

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

  readonly faction = signal<RosterFilter>('');
  readonly search = signal('');

  readonly visibleHeroes = computed(() => {
    const faction = this.faction();
    const term = this.search();

    return this.heroes()
      .filter(
        (hero) =>
          !faction || (faction === 'a-hero' ? hero.kind === 'a-hero' : hero.faction === faction),
      )
      .filter((hero) => includesText(term, [hero.name]))
      .sort(
        (first, second) =>
          ((first.tier && TIER_RANK.get(first.tier)) ?? UNRANKED) -
            ((second.tier && TIER_RANK.get(second.tier)) ?? UNRANKED) ||
          compareNames(first, second),
      );
  });

  isPlaced(slug: string): boolean {
    return this.placed().some((slot) => slot?.hero === slug);
  }

  onDrop(event: CdkDragDrop<unknown, unknown, DragPayload>): void {
    const { from } = event.item.data;

    if (from) {
      this.returned.emit(from);
    }
  }
}

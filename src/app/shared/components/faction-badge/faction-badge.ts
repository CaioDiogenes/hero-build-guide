import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { getFaction } from '../../../core/constants/factions';
import { HeroFaction } from '../../../core/models/faction.model';
import { FactionIcon } from '../faction-icon/faction-icon';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-faction-badge',
  imports: [FactionIcon],
  templateUrl: './faction-badge.html',
  styleUrl: './faction-badge.scss',
})
export class FactionBadge {
  readonly faction = input.required<HeroFaction>();

  readonly label = computed(() => getFaction(this.faction()).shortName);
}

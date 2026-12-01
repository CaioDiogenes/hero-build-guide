import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';

import { getFaction } from '../../../core/constants/factions';
import { HeroFaction } from '../../../core/models/faction.model';
import { AppPathService } from '../../../core/services/app-path.service';

// Renders a faction's in-game emblem (FACTIONS[].icon in core/constants/factions.ts)
// with a soft glow in the faction color. Decorative — the faction name is always
// shown next to it — so it is hidden from assistive tech.
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-faction-icon',
  templateUrl: './faction-icon.html',
  styleUrl: './faction-icon.scss',
  host: {
    '[attr.data-faction]': 'faction()',
    '[style.--faction-icon-size]': 'size() + "px"',
    'aria-hidden': 'true',
  },
})
export class FactionIcon {
  private readonly appPath = inject(AppPathService);

  readonly faction = input.required<HeroFaction>();
  readonly size = input(16);

  readonly src = computed(() => this.appPath.getUrl(getFaction(this.faction()).icon));
}

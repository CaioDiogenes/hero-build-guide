import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { FACTION_NAVIGATION } from '../../core/constants/factions';
import { GUIDE_LINKS } from '../../core/constants/navigation';
import { storedSignal } from '../../core/utils/stored-signal';
import { FactionIcon } from '../../shared/components/faction-icon/faction-icon';
import { NavIcon } from '../../shared/components/nav-icon/nav-icon';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, FactionIcon, NavIcon],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
  host: {
    '[class.collapsed]': 'collapsed()',
  },
})
export class Sidebar {
  readonly guideLinks = GUIDE_LINKS;
  readonly factions = FACTION_NAVIGATION;

  private readonly preference = storedSignal('hbg-sidebar', { collapsed: false });

  readonly collapsed = computed(() => this.preference().collapsed);

  toggle(): void {
    this.preference.set({ collapsed: !this.collapsed() });
  }
}

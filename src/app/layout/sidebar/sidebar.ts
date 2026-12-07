import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GUIDE_LINKS, MAIN_LINKS } from '../../core/constants/navigation';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { FACTION_NAVIGATION } from '../../core/constants/factions';
import { FactionIcon } from '../../shared/components/faction-icon/faction-icon';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, FactionIcon],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  readonly mainLinks = MAIN_LINKS;
  readonly guideLinks = GUIDE_LINKS;
  readonly factions = FACTION_NAVIGATION;
}

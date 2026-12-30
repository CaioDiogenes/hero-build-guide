import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { FACTION_NAVIGATION } from '../../core/constants/factions';
import { GUIDE_LINKS, MAIN_LINKS } from '../../core/constants/navigation';
import { AuthControls } from '../../shared/components/auth-controls/auth-controls';
import { FactionIcon } from '../../shared/components/faction-icon/faction-icon';
import { NavIcon } from '../../shared/components/nav-icon/nav-icon';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-mobile-navigation',
  imports: [AuthControls, RouterLink, RouterLinkActive, FactionIcon, NavIcon],
  templateUrl: './mobile-navigation.html',
  styleUrl: './mobile-navigation.scss',
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class MobileNavigation {
  readonly open = input(false);
  readonly closeMenu = output<void>();

  readonly mainLinks = MAIN_LINKS;
  readonly guideLinks = GUIDE_LINKS;
  readonly factions = FACTION_NAVIGATION;

  close(): void {
    this.closeMenu.emit();
  }

  onEscape(): void {
    if (this.open()) {
      this.close();
    }
  }
}

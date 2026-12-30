import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { GUIDE_VERSION } from '../../core/constants/guide-version';
import { HEADER_LINKS } from '../../core/constants/navigation';
import { AuthControls } from '../../shared/components/auth-controls/auth-controls';
import { NavIcon } from '../../shared/components/nav-icon/nav-icon';
import { HeroSearch } from '../hero-search/hero-search';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-header',
  imports: [AuthControls, HeroSearch, NavIcon, RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  readonly links = HEADER_LINKS;
  readonly guideVersion = GUIDE_VERSION;

  readonly menuToggle = output<void>();

  onMenuToggle(): void {
    this.menuToggle.emit();
  }
}

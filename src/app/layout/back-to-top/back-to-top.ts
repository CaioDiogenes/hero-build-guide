import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

import { NavIcon } from '../../shared/components/nav-icon/nav-icon';

const SCREENS_BEFORE_SHOWN = 1.5;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-back-to-top',
  imports: [NavIcon],
  templateUrl: './back-to-top.html',
  styleUrl: './back-to-top.scss',
  host: {
    '(window:scroll)': 'onScroll()',
  },
})
export class BackToTop {
  readonly shown = signal(false);

  onScroll(): void {
    this.shown.set(window.scrollY > window.innerHeight * SCREENS_BEFORE_SHOWN);
  }

  scrollUp(): void {
    window.scrollTo({ top: 0 });
  }
}

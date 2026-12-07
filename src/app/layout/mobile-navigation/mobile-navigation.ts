import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { FACTION_NAVIGATION } from '../../core/constants/factions';
import { GUIDE_LINKS, MAIN_LINKS } from '../../core/constants/navigation';
import { AuthService } from '../../core/services/auth.service';
import { FactionIcon } from '../../shared/components/faction-icon/faction-icon';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-mobile-navigation',
  imports: [RouterLink, RouterLinkActive, FactionIcon],
  templateUrl: './mobile-navigation.html',
  styleUrl: './mobile-navigation.scss',
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class MobileNavigation {
  private readonly authService = inject(AuthService);

  readonly open = input(false);
  readonly closeMenu = output<void>();

  readonly mainLinks = MAIN_LINKS;
  readonly guideLinks = GUIDE_LINKS;
  readonly factions = FACTION_NAVIGATION;
  readonly currentUser = toSignal(this.authService.currentUser$, { initialValue: null });

  close(): void {
    this.closeMenu.emit();
  }

  onEscape(): void {
    if (this.open()) {
      this.close();
    }
  }

  async onSignIn(): Promise<void> {
    await this.authService.signInWithGoogle();
    this.close();
  }

  async onSignOut(): Promise<void> {
    await this.authService.signOut();
    this.close();
  }
}

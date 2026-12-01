import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { HOME_LINK_ACTIVE_OPTIONS } from '../../core/constants/navigation';
import { DOCUMENT } from '@angular/common';
import { inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

import { FACTION_NAVIGATION } from '../../core/constants/factions';
import { AuthService } from '../../core/services/auth.service';
import { FactionIcon } from '../../shared/components/faction-icon/faction-icon';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-mobile-navigation',
  imports: [RouterLink, RouterLinkActive, FactionIcon],
  templateUrl: './mobile-navigation.html',
  styleUrl: './mobile-navigation.scss',
})
export class MobileNavigation {
  readonly homeLinkActiveOptions = HOME_LINK_ACTIVE_OPTIONS;
  private readonly authService = inject(AuthService);

  readonly open = input(false);
  readonly closeMenu = output<void>();

  readonly factions = FACTION_NAVIGATION;
  readonly currentUser = toSignal(this.authService.currentUser$, { initialValue: null });

  close(): void {
    this.closeMenu.emit();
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

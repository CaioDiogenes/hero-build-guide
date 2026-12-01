import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { HOME_LINK_ACTIVE_OPTIONS } from '../../core/constants/navigation';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { GUIDE_VERSION } from '../../core/constants/guide-version';
import { HeroSearch } from '../hero-search/hero-search';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, HeroSearch],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  readonly homeLinkActiveOptions = HOME_LINK_ACTIVE_OPTIONS;
  readonly guideVersion = GUIDE_VERSION;
  private readonly authService = inject(AuthService);

  readonly menuToggle = output<void>();
  readonly currentUser = toSignal(this.authService.currentUser$, { initialValue: null });

  onMenuToggle(): void {
    this.menuToggle.emit();
  }

  async onSignIn(): Promise<void> {
    await this.authService.signInWithGoogle();
  }

  async onSignOut(): Promise<void> {
    await this.authService.signOut();
  }
}

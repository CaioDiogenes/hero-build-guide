import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import { AuthService } from '../../../core/services/auth.service';
import { injectIsEditor } from '../../../core/utils/is-editor';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-auth-controls',
  templateUrl: './auth-controls.html',
  styleUrl: './auth-controls.scss',
})
export class AuthControls {
  private readonly authService = inject(AuthService);

  readonly finished = output<void>();

  readonly currentUser = toSignal(this.authService.currentUser$, { initialValue: null });
  readonly error = signal<string | undefined>(undefined);
  readonly isEditor = injectIsEditor();

  prepare(): void {
    this.authService.prepare();
  }

  async signIn(): Promise<void> {
    this.error.set(undefined);
    const error = await this.authService.signInWithGoogle();
    this.error.set(error);

    if (!error) {
      this.finished.emit();
    }
  }

  async signOut(): Promise<void> {
    await this.authService.signOut();
    this.finished.emit();
  }
}

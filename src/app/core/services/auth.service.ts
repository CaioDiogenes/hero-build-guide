import { Injectable, Injector, inject, runInInjectionContext } from '@angular/core';
import { Auth, GoogleAuthProvider, authState, signInWithPopup, signOut } from '@angular/fire/auth';
import { doc, docData, Firestore } from '@angular/fire/firestore';
import { catchError, map, of, shareReplay, switchMap } from 'rxjs';

const CLOSED_BY_USER = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'];

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly auth = inject(Auth);
  private readonly firestore = inject(Firestore);
  private readonly injector = inject(Injector);

  readonly currentUser$ = authState(this.auth).pipe(
    shareReplay({
      bufferSize: 1,
      refCount: true,
    }),
  );

  readonly isEditor$ = this.currentUser$.pipe(
    switchMap((user) =>
      user
        ? this.run(() => docData(doc(this.firestore, 'editors', user.uid))).pipe(
            map((editorDoc) => editorDoc !== undefined),
            catchError(() => of(false)),
          )
        : of(false),
    ),
    shareReplay({
      bufferSize: 1,
      refCount: true,
    }),
  );

  async signInWithGoogle(): Promise<string | undefined> {
    try {
      await this.run(() => signInWithPopup(this.auth, new GoogleAuthProvider()));
    } catch (error) {
      const code = (error as { code?: string }).code ?? '';

      if (!CLOSED_BY_USER.includes(code)) {
        console.warn('Sign-in failed', error);
        return code === 'auth/popup-blocked'
          ? 'Your browser blocked the sign-in window. Allow pop-ups and try again.'
          : 'Sign-in failed. Please try again.';
      }
    }

    return undefined;
  }

  async signOut(): Promise<void> {
    await this.run(() => signOut(this.auth));
  }

  private run<T>(fn: () => T): T {
    return runInInjectionContext(this.injector, fn);
  }
}

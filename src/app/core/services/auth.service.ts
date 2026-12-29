import { Injectable, inject } from '@angular/core';
import {
  BehaviorSubject,
  catchError,
  distinctUntilChanged,
  filter,
  map,
  merge,
  of,
  shareReplay,
  startWith,
  switchMap,
  tap,
} from 'rxjs';

import { SessionUser } from '../models/firebase-client.model';
import { mayBeSignedIn, rememberSignIn } from '../utils/session-flag';
import { FirebaseService } from './firebase.service';

const CLOSED_BY_USER = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'];

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly firebase = inject(FirebaseService);
  private readonly expected$ = new BehaviorSubject<boolean | undefined>(undefined);

  private readonly restoredUser$ = this.firebase.client$.pipe(
    switchMap((client) => client.user$),
    tap((user) => rememberSignIn(user !== null)),
    shareReplay({ bufferSize: 1, refCount: false }),
  );

  readonly currentUser$ = this.restoredUser$.pipe(startWith(null as SessionUser | null));

  readonly signedIn$ = merge(
    this.expected$.pipe(filter((expected) => expected !== undefined)),
    this.restoredUser$.pipe(map((user) => user !== null)),
  ).pipe(distinctUntilChanged(), shareReplay({ bufferSize: 1, refCount: false }));

  readonly isEditor$ = this.currentUser$.pipe(
    switchMap((user) =>
      user
        ? this.firebase.client$.pipe(
            switchMap((client) => client.exists$('editors', user.uid)),
            catchError(() => of(false)),
          )
        : of(false),
    ),
    distinctUntilChanged(),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  constructor() {
    void this.restoreSession();
  }

  prepare(): void {
    this.firebase.load().catch(() => undefined);
  }

  async signInWithGoogle(): Promise<string | undefined> {
    try {
      const client = await this.firebase.load();
      await client.signIn();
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
    const client = await this.firebase.load();
    await client.signOut();
  }

  private async restoreSession(): Promise<void> {
    const expected = await mayBeSignedIn();
    this.expected$.next(expected);

    if (expected) {
      await this.firebase.load().catch(() => this.expected$.next(false));
    }
  }
}

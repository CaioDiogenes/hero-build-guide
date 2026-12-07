import { Injectable, Injector, inject, runInInjectionContext } from '@angular/core';
import { Auth, GoogleAuthProvider, authState, signInWithPopup, signOut } from '@angular/fire/auth';
import { doc, docData, Firestore } from '@angular/fire/firestore';
import { catchError, map, of, shareReplay, switchMap } from 'rxjs';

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

  async signInWithGoogle(): Promise<void> {
    try {
      await this.run(() => signInWithPopup(this.auth, new GoogleAuthProvider()));
    } catch (error) {
      console.warn('Sign-in failed', error);
    }
  }

  async signOut(): Promise<void> {
    await this.run(() => signOut(this.auth));
  }

  private run<T>(fn: () => T): T {
    return runInInjectionContext(this.injector, fn);
  }
}

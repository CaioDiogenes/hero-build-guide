import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, defer, map, shareReplay, switchMap } from 'rxjs';

import { Content, ContentSnapshot } from '../models/content.model';
import { AppPathService } from './app-path.service';
import { AuthService } from './auth.service';
import { FirebaseService } from './firebase.service';

@Injectable({
  providedIn: 'root',
})
export class ContentService {
  private readonly auth = inject(AuthService);
  private readonly firebase = inject(FirebaseService);

  private readonly snapshot$ = inject(HttpClient)
    .get<ContentSnapshot>(inject(AppPathService).getUrl('api/data'))
    .pipe(
      map((snapshot) => {
        if (!Array.isArray(snapshot?.heroes)) {
          throw new Error('The content copy has no heroes.');
        }

        return snapshot;
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

  watch<T>(
    name: string,
    pick: (snapshot: ContentSnapshot) => T[],
    idField?: string,
  ): Observable<Content<T>> {
    const live$ = defer(() => this.firebase.load()).pipe(
      switchMap((client) => client.collection$<T>(name, idField)),
      map((docs) => ({ docs, live: true })),
    );

    return this.auth.signedIn$.pipe(
      switchMap((signedIn) =>
        signedIn
          ? live$
          : this.snapshot$.pipe(
              map((snapshot) => ({ docs: pick(snapshot), live: false })),
              catchError(() => live$),
            ),
      ),
    );
  }
}

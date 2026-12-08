import { Injectable, Injector, inject, runInInjectionContext } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Auth } from '@angular/fire/auth';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  runTransaction,
  serverTimestamp,
} from '@angular/fire/firestore';
import { Observable, catchError, of } from 'rxjs';

import { Stigma } from '../models/stigma.model';
import { toSlug } from '../utils/slug.util';

@Injectable({
  providedIn: 'root',
})
export class StigmaService {
  private readonly firestore = inject(Firestore);
  private readonly auth = inject(Auth);
  private readonly injector = inject(Injector);

  readonly stigmata = toSignal(
    (collectionData(collection(this.firestore, 'stigmata')) as Observable<Stigma[]>).pipe(
      catchError(() => of([] as Stigma[])),
    ),
    { initialValue: [] as Stigma[] },
  );

  saveStigma(stigma: Stigma): Promise<void> {
    return runInInjectionContext(this.injector, () => {
      const slug = toSlug(stigma.name);
      const stigmaRef = doc(this.firestore, 'stigmata', slug);
      const editRef = doc(collection(this.firestore, 'stigmaEdits'));
      const editor = this.auth.currentUser;

      return runTransaction(this.firestore, async (transaction) => {
        const live = await transaction.get(stigmaRef);

        transaction.set(stigmaRef, stigma);
        transaction.set(editRef, {
          stigmaSlug: slug,
          editorUid: editor?.uid ?? null,
          editorEmail: editor?.email ?? null,
          previousValue: live.data() ?? null,
          newValue: stigma,
          timestamp: serverTimestamp(),
        });
      });
    });
  }
}

import { Injectable, Injector, Signal, inject, runInInjectionContext } from '@angular/core';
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

import { ItemType, SavedItem } from '../models/item.model';
import { toSlug } from '../utils/slug.util';

@Injectable({
  providedIn: 'root',
})
export class ItemService {
  private readonly firestore = inject(Firestore);
  private readonly auth = inject(Auth);
  private readonly injector = inject(Injector);

  readonly saved: Record<ItemType, Signal<SavedItem[]>> = {
    stigmata: this.load('stigmata'),
    artifacts: this.load('artifacts'),
    collections: this.load('collections'),
    gems: this.load('gems'),
  };

  saveItem(type: ItemType, item: SavedItem): Promise<void> {
    return runInInjectionContext(this.injector, () => {
      const slug = toSlug(item.name);
      const itemRef = doc(this.firestore, type, slug);
      const editRef = doc(collection(this.firestore, 'itemEdits'));
      const editor = this.auth.currentUser;

      return runTransaction(this.firestore, async (transaction) => {
        const live = await transaction.get(itemRef);

        transaction.set(itemRef, item);
        transaction.set(editRef, {
          itemPath: `${type}/${slug}`,
          editorUid: editor?.uid ?? null,
          editorEmail: editor?.email ?? null,
          previousValue: live.data() ?? null,
          newValue: item,
          timestamp: serverTimestamp(),
        });
      });
    });
  }

  private load(type: ItemType): Signal<SavedItem[]> {
    const items$ = collectionData(collection(this.firestore, type)) as Observable<SavedItem[]>;

    return toSignal(items$.pipe(catchError(() => of([] as SavedItem[]))), {
      initialValue: [] as SavedItem[],
    });
  }
}

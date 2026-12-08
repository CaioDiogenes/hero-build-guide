import { Injectable, Signal, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Firestore, collection, collectionData } from '@angular/fire/firestore';
import { Observable, catchError, of } from 'rxjs';

import { ItemType, SavedItem } from '../models/item.model';
import { toSlug } from '../utils/slug.util';
import { AuditedWriteService } from './audited-write.service';

@Injectable({
  providedIn: 'root',
})
export class ItemService {
  private readonly firestore = inject(Firestore);
  private readonly audited = inject(AuditedWriteService);

  readonly saved: Record<ItemType, Signal<SavedItem[]>> = {
    stigmata: this.load('stigmata'),
    artifacts: this.load('artifacts'),
    collections: this.load('collections'),
    gems: this.load('gems'),
  };

  async saveItem(type: ItemType, item: SavedItem): Promise<void> {
    const slug = toSlug(item.name);

    await this.audited.write({
      path: [type, slug],
      value: item,
      audit: { collection: 'itemEdits', target: { itemPath: `${type}/${slug}` } },
    });
  }

  private load(type: ItemType): Signal<SavedItem[]> {
    const items$ = collectionData(collection(this.firestore, type)) as Observable<SavedItem[]>;

    return toSignal(items$.pipe(catchError(() => of([] as SavedItem[]))), {
      initialValue: [] as SavedItem[],
    });
  }
}

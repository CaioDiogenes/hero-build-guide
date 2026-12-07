import { Injectable, Injector, inject, runInInjectionContext } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  runTransaction,
  serverTimestamp,
} from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { Observable, map, shareReplay } from 'rxjs';

import {
  DraftSlot,
  LINEUP_SLOT_COUNT,
  LINEUP_TEAM_IDS,
  Lineup,
  createEmptyLineup,
} from '../models/lineup.model';

@Injectable({
  providedIn: 'root',
})
export class LineupService {
  private readonly firestore = inject(Firestore);
  private readonly auth = inject(Auth);
  private readonly injector = inject(Injector);

  readonly lineups$: Observable<Lineup[]> = this.run(() =>
    collectionData(collection(this.firestore, 'lineups'), { idField: 'id' }),
  ).pipe(
    map((docs) => {
      const byId = new Map((docs as Lineup[]).map((lineup) => [lineup.id, lineup]));

      return LINEUP_TEAM_IDS.map((id) => normalize(byId.get(id) ?? createEmptyLineup(id)));
    }),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  saveLineup(lineup: Lineup): Promise<void> {
    const { id, ...data } = normalize(lineup);

    return this.run(() => {
      const lineupRef = doc(this.firestore, 'lineups', id);
      const editRef = doc(collection(this.firestore, 'lineupEdits'));
      const editor = this.auth.currentUser;

      return runTransaction(this.firestore, async (transaction) => {
        const live = await transaction.get(lineupRef);

        transaction.set(lineupRef, data);
        transaction.set(editRef, {
          lineupId: id,
          editorUid: editor?.uid ?? null,
          editorEmail: editor?.email ?? null,
          previousValue: live.data() ?? null,
          newValue: data,
          timestamp: serverTimestamp(),
        });
      });
    });
  }

  private run<T>(fn: () => T): T {
    return runInInjectionContext(this.injector, fn);
  }
}

function normalize(lineup: Lineup): Lineup {
  const toSlot = (value: DraftSlot | string | null | undefined): DraftSlot | null => {
    if (!value) {
      return null;
    }
    if (typeof value === 'string') {
      return { hero: value };
    }
    return value.artifact ? { hero: value.hero, artifact: value.artifact } : { hero: value.hero };
  };
  const fit = (formation: (DraftSlot | string | null)[] | undefined) =>
    Array.from({ length: LINEUP_SLOT_COUNT }, (_, index) => toSlot(formation?.[index]));
  const notes = lineup.notes?.trim();

  return {
    id: lineup.id,
    enemy: fit(lineup.enemy),
    ally: fit(lineup.ally),
    ...(notes ? { notes } : {}),
  };
}

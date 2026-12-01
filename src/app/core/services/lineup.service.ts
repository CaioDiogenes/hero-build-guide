import { Injectable, Injector, inject, runInInjectionContext } from '@angular/core';
import {
  Firestore,
  addDoc,
  collection,
  collectionData,
  doc,
  serverTimestamp,
  setDoc,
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

// Match drafts live in Firestore `lineups/{teamId}` — publicly readable, writable only
// by allowlisted editors (firestore.rules re-checks `editors/{uid}` exactly as for
// heroes). Like HeroService, every save also appends to an audit collection
// (`lineupEdits`), since there is no review step.
@Injectable({
  providedIn: 'root',
})
export class LineupService {
  private readonly firestore = inject(Firestore);
  private readonly auth = inject(Auth);
  private readonly injector = inject(Injector);

  /** Always all LINEUP_TEAM_IDS in order; teams never saved yet come back empty. */
  readonly lineups$: Observable<Lineup[]> = this.run(() =>
    collectionData(collection(this.firestore, 'lineups'), { idField: 'id' }),
  ).pipe(
    map((docs) => {
      const byId = new Map((docs as Lineup[]).map((lineup) => [lineup.id, lineup]));

      return LINEUP_TEAM_IDS.map((id) => normalize(byId.get(id) ?? createEmptyLineup(id)));
    }),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  async saveLineup(previous: Lineup, next: Lineup): Promise<void> {
    const { id, ...data } = normalize(next);
    const editor = this.auth.currentUser;

    await this.run(() => setDoc(doc(this.firestore, 'lineups', id), data));
    await this.run(() =>
      addDoc(collection(this.firestore, 'lineupEdits'), {
        lineupId: id,
        editorUid: editor?.uid ?? null,
        editorEmail: editor?.email ?? null,
        previousValue: normalize(previous),
        newValue: normalize(next),
        timestamp: serverTimestamp(),
      }),
    );
  }

  private run<T>(fn: () => T): T {
    return runInInjectionContext(this.injector, fn);
  }
}

// Pads/trims formations to exactly LINEUP_SLOT_COUNT, drops empty `notes`/`artifact`
// (Firestore rejects `undefined`), and upgrades drafts saved before equipment existed,
// whose slots were bare hero-slug strings.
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

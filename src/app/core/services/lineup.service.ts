import { Injectable, inject } from '@angular/core';
import { distinctUntilChanged, map, shareReplay } from 'rxjs';

import {
  DraftSlot,
  LINEUP_SLOT_COUNT,
  LINEUP_TEAM_IDS,
  Lineup,
  createEmptyLineup,
} from '../models/lineup.model';
import { AuditedWriteService } from './audited-write.service';
import { ContentService } from './content.service';

@Injectable({
  providedIn: 'root',
})
export class LineupService {
  private readonly audited = inject(AuditedWriteService);

  private readonly content$ = inject(ContentService)
    .watch<Lineup>('lineups', (snapshot) => snapshot.lineups, 'id')
    .pipe(shareReplay({ bufferSize: 1, refCount: true }));

  readonly lineups$ = this.content$.pipe(
    map(({ docs }) => {
      const byId = new Map(docs.map((lineup) => [lineup.id, lineup]));

      return LINEUP_TEAM_IDS.map((id) => normalize(byId.get(id) ?? createEmptyLineup(id)));
    }),
  );

  readonly live$ = this.content$.pipe(
    map(({ live }) => live),
    distinctUntilChanged(),
  );

  async saveLineup(lineup: Lineup): Promise<void> {
    const { id, ...value } = normalize(lineup);

    await this.audited.write({
      path: ['lineups', id],
      value,
      audit: { collection: 'lineupEdits', target: { lineupId: id } },
    });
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

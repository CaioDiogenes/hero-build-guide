import { CdkDrag, CdkDragDrop, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';

import { FACTIONS } from '../../core/constants/factions';
import { DraftHero } from '../../core/models/draft-hero.model';
import {
  DraftSlot,
  Formation,
  LINEUP_ROW_SIZE,
  Lineup,
  LineupSide,
  LineupTeamId,
} from '../../core/models/lineup.model';
import { DraftHeroService } from '../../core/services/draft-hero.service';
import { LineupService } from '../../core/services/lineup.service';
import { injectIsEditor } from '../../core/utils/is-editor';
import { FactionIcon } from '../../shared/components/faction-icon/faction-icon';
import { DraftHeroCard } from './draft-hero-card/draft-hero-card';
import { ArtifactPicker } from './artifact-picker/artifact-picker';
import { DraftRoster } from './draft-roster/draft-roster';
import { DraftTeamTabs } from './draft-team-tabs/draft-team-tabs';
import { DragPayload, SlotRef } from './match-draft.types';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-match-draft',
  imports: [
    CdkDropListGroup,
    CdkDropList,
    CdkDrag,
    ArtifactPicker,
    DraftHeroCard,
    DraftRoster,
    DraftTeamTabs,
    FactionIcon,
    RouterLink,
  ],
  templateUrl: './match-draft.html',
  styleUrl: './match-draft.scss',
  host: {
    '(window:beforeunload)': 'onBeforeUnload($event)',
  },
})
export class MatchDraft {
  private readonly lineupService = inject(LineupService);

  readonly sides: readonly LineupSide[] = ['enemy', 'ally'];
  readonly factions = FACTIONS;
  readonly rows: Record<LineupSide, number[][]> = {
    enemy: [
      [3, 4, 5],
      [0, 1, 2],
    ],
    ally: [
      [0, 1, 2],
      [3, 4, 5],
    ],
  };

  private readonly isEditor = injectIsEditor();
  private readonly isLive = toSignal(
    inject(LineupService).live$.pipe(catchError(() => of(false))),
    {
      initialValue: false,
    },
  );
  readonly canEdit = computed(() => this.isEditor() && this.isLive());
  readonly heroes = toSignal(inject(DraftHeroService).draftHeroes$, {
    initialValue: [] as DraftHero[],
  });
  readonly lineups = toSignal(this.lineupService.lineups$.pipe(catchError(() => of(null))));

  readonly activeTeam = signal<LineupTeamId>('1');
  readonly draft = signal<Lineup | null>(null);
  readonly selectedSlot = signal<SlotRef | null>(null);
  readonly equipSlot = signal<SlotRef | null>(null);
  readonly saving = signal(false);
  readonly saveError = signal<string | null>(null);

  readonly editing = computed(() => this.draft() !== null);

  readonly heroesBySlug = computed(
    () => new Map(this.heroes().map((hero) => [hero.slug, hero] as const)),
  );

  private readonly savedLineup = computed(() =>
    this.lineups()?.find((lineup) => lineup.id === this.activeTeam()),
  );

  readonly lineup = computed(() => this.draft() ?? this.savedLineup());

  readonly isEmpty = computed(() => {
    const lineup = this.lineup();

    return !!lineup && [...lineup.enemy, ...lineup.ally].every((slot) => !slot);
  });

  readonly dirty = computed(() => {
    const draft = this.draft();
    const saved = this.savedLineup();

    return !!draft && !!saved && JSON.stringify(draft) !== JSON.stringify(saved);
  });

  readonly factionCounts = computed(() => {
    const lineup = this.lineup();
    const count = (formation: Formation) =>
      FACTIONS.map((faction) => ({
        faction: faction.id,
        count: formation.filter((slot) => this.heroAt(slot?.hero)?.faction === faction.id).length,
      })).filter((entry) => entry.count > 0);

    return {
      enemy: lineup ? count(lineup.enemy) : [],
      ally: lineup ? count(lineup.ally) : [],
    };
  });

  readonly equipment = computed(() => {
    const lineup = this.lineup();

    return this.sides.flatMap((side) =>
      (lineup?.[side] ?? []).flatMap((slot, index) =>
        slot?.artifact
          ? [
              {
                id: `${side}-${index}`,
                owner: side === 'enemy' ? 'Enemy' : 'Your team',
                hero: this.heroAt(slot.hero)?.name ?? slot.hero,
                artifact: slot.artifact,
              },
            ]
          : [],
      ),
    );
  });

  buildLink(hero: DraftHero): string[] {
    return hero.kind === 'hero' ? ['/heroes', hero.slug] : ['/guide/a-hero-pve'];
  }

  heroAt(slug: string | null | undefined): DraftHero | undefined {
    return slug ? this.heroesBySlug().get(slug) : undefined;
  }

  slotAt(side: LineupSide, index: number): DraftSlot | null {
    return this.lineup()?.[side][index] ?? null;
  }

  slugAt(side: LineupSide, index: number): string | null {
    return this.slotAt(side, index)?.hero ?? null;
  }

  openEquip(side: LineupSide, index: number): void {
    if (this.editing() && this.slugAt(side, index)) {
      this.equipSlot.set({ side, index });
    }
  }

  onEquipChosen(artifact: string | null): void {
    const target = this.equipSlot();

    if (target) {
      this.update((lineup) => {
        const slot = lineup[target.side][target.index];

        if (slot) {
          if (artifact) {
            slot.artifact = artifact;
          } else {
            delete slot.artifact;
          }
        }
      });
    }
    this.equipSlot.set(null);
  }

  isSelected(side: LineupSide, index: number): boolean {
    const selected = this.selectedSlot();

    return selected?.side === side && selected.index === index;
  }

  slotLabel(side: LineupSide, index: number): string {
    const row = index < LINEUP_ROW_SIZE ? 'front' : 'back';
    const hero = this.heroAt(this.slugAt(side, index));
    const owner = side === 'enemy' ? 'Enemy' : 'Your';

    return `${owner} ${row} row, slot ${(index % LINEUP_ROW_SIZE) + 1}: ${hero?.name ?? 'empty'}`;
  }

  selectTeam(id: LineupTeamId): void {
    if (!this.editing()) {
      this.activeTeam.set(id);
    }
  }

  startEditing(): void {
    const saved = this.savedLineup();

    if (saved) {
      this.draft.set(structuredClone(saved));
      this.saveError.set(null);
    }
  }

  cancelEditing(): void {
    this.draft.set(null);
    this.selectedSlot.set(null);
    this.equipSlot.set(null);
    this.saveError.set(null);
  }

  canLeave(): boolean {
    return !this.dirty() || confirm('Leave without saving this draft?');
  }

  onBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.dirty()) {
      event.preventDefault();
    }
  }

  async save(): Promise<void> {
    const draft = this.draft();

    if (!draft) {
      return;
    }

    this.saving.set(true);
    this.saveError.set(null);

    try {
      await this.lineupService.saveLineup(draft);
      this.cancelEditing();
    } catch (error) {
      console.error('Saving lineup failed', error);
      this.saveError.set('Could not save this draft. Check that you are signed in as an editor.');
    } finally {
      this.saving.set(false);
    }
  }

  clearSide(side: LineupSide): void {
    this.update((lineup) => lineup[side].fill(null));
  }

  updateNotes(notes: string): void {
    this.update((lineup) => (lineup.notes = notes));
  }

  onDrop(event: CdkDragDrop<SlotRef, unknown, DragPayload>): void {
    const { slug, from } = event.item.data;

    this.place(slug, from, event.container.data);
  }

  onSlotClick(side: LineupSide, index: number): void {
    if (!this.editing()) {
      return;
    }

    const selected = this.selectedSlot();

    if (selected && !this.isSelected(side, index)) {
      const slug = this.slugAt(selected.side, selected.index);

      if (slug) {
        this.place(slug, selected, { side, index });
      }
      this.selectedSlot.set(null);
    } else {
      this.selectedSlot.set(selected ? null : { side, index });
    }
  }

  onRosterClick(hero: DraftHero): void {
    const target = this.selectedSlot() ?? this.firstEmptySlot('ally');

    if (target) {
      this.place(hero.slug, null, target);
      this.selectedSlot.set(null);
    }
  }

  removeAt(slot: SlotRef): void {
    this.update((lineup) => (lineup[slot.side][slot.index] = null));
  }

  private place(slug: string, from: SlotRef | null, target: SlotRef): void {
    this.update((lineup) => {
      const targetFormation = lineup[target.side];

      if (from) {
        const moving = lineup[from.side][from.index] ?? { hero: slug };
        lineup[from.side][from.index] = targetFormation[target.index];
        targetFormation[target.index] = moving;
      } else {
        targetFormation[target.index] = { hero: slug };
      }
    });
  }

  private firstEmptySlot(side: LineupSide): SlotRef | null {
    const index = this.lineup()?.[side].indexOf(null) ?? -1;

    return index === -1 ? null : { side, index };
  }

  private update(mutate: (lineup: Lineup) => void): void {
    const draft = this.draft();

    if (draft) {
      const next = structuredClone(draft);
      mutate(next);
      this.draft.set(next);
    }
  }
}

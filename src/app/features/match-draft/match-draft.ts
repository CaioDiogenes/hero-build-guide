import { CdkDrag, CdkDragDrop, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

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
import { AuthService } from '../../core/services/auth.service';
import { DraftHeroService } from '../../core/services/draft-hero.service';
import { LineupService } from '../../core/services/lineup.service';
import { FactionIcon } from '../../shared/components/faction-icon/faction-icon';
import { DraftHeroCard } from './draft-hero-card/draft-hero-card';
import { ArtifactPicker } from './artifact-picker/artifact-picker';
import { DraftRoster } from './draft-roster/draft-roster';
import { DraftTeamTabs } from './draft-team-tabs/draft-team-tabs';
import { DragPayload, DropTarget, SlotRef } from './match-draft.types';

// Match draft board (/match-draft): per team tab, the enemy formation on top and the
// counter formation below, mirroring the in-game match screen. Anyone can view;
// editors (AuthService.isEditor$, enforced again by firestore.rules) get Edit mode:
// drag heroes from the roster onto slots, between slots to swap, or back onto the
// roster to remove. Clicking a slot then a roster hero does the same without dragging.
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
  ],
  templateUrl: './match-draft.html',
  styleUrl: './match-draft.scss',
})
export class MatchDraft {
  private readonly lineupService = inject(LineupService);

  readonly sides: readonly LineupSide[] = ['enemy', 'ally'];
  readonly factions = FACTIONS;
  /** Row order per side, so each front row (slots 0–2) sits next to the VS line. */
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

  readonly isEditor = toSignal(inject(AuthService).isEditor$, { initialValue: false });
  readonly heroes = toSignal(inject(DraftHeroService).draftHeroes$, {
    initialValue: [] as DraftHero[],
  });
  readonly lineups = toSignal(this.lineupService.lineups$);

  readonly activeTeam = signal<LineupTeamId>('1');
  readonly draft = signal<Lineup | null>(null);
  readonly selectedSlot = signal<SlotRef | null>(null);
  /** Slot whose artifact picker is open. */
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

  /** What the board shows: the working copy while editing, otherwise the saved draft. */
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

  /** Faction head-count per side, shown beside the VS line (faction bonuses). */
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

  heroAt(slug: string | null | undefined): DraftHero | undefined {
    return slug ? this.heroesBySlug().get(slug) : undefined;
  }

  slotAt(side: LineupSide, index: number): DraftSlot | null {
    return this.lineup()?.[side][index] ?? null;
  }

  slugAt(side: LineupSide, index: number): string | null {
    return this.slotAt(side, index)?.hero ?? null;
  }

  // --- equipment ---------------------------------------------------------------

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
    this.saveError.set(null);
  }

  async save(): Promise<void> {
    const draft = this.draft();
    const saved = this.savedLineup();

    if (!draft || !saved) {
      return;
    }

    this.saving.set(true);
    this.saveError.set(null);

    try {
      await this.lineupService.saveLineup(saved, draft);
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

  // --- drag & drop -----------------------------------------------------------

  slotTarget(side: LineupSide, index: number): DropTarget {
    return { side, index };
  }

  onDrop(event: CdkDragDrop<DropTarget, DropTarget, DragPayload>): void {
    const { slug, from } = event.item.data;
    const target = event.container.data;

    if (target === 'roster') {
      if (from) {
        this.removeAt(from);
      }
    } else {
      this.place(slug, from, target);
    }
  }

  // --- click-to-place (keyboard / no-drag fallback) ---------------------------

  onSlotClick(side: LineupSide, index: number): void {
    if (!this.editing()) {
      return;
    }

    const selected = this.selectedSlot();

    if (selected && !(selected.side === side && selected.index === index)) {
      // Second slot clicked: move/swap the selected slot's hero here.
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

  // A hero appears at most once per side: placing one that is already elsewhere on the
  // target side moves it (swapping with whatever was in the target slot). Slots move as
  // a whole, so a hero's equipped artifact goes with them.
  private place(slug: string, from: SlotRef | null, target: SlotRef): void {
    this.update((lineup) => {
      const targetFormation = lineup[target.side];
      const displaced = targetFormation[target.index];
      let moving: DraftSlot = { hero: slug };

      if (from) {
        moving = lineup[from.side][from.index] ?? moving;
        lineup[from.side][from.index] = displaced;
      } else {
        const existing = targetFormation.findIndex((slot) => slot?.hero === slug);

        if (existing !== -1) {
          moving = targetFormation[existing] ?? moving;
          targetFormation[existing] = displaced;
        }
      }

      targetFormation[target.index] = moving;

      // Moving across sides could leave a duplicate on the target side.
      const duplicate = targetFormation.findIndex(
        (slot, index) => slot?.hero === slug && index !== target.index,
      );

      if (duplicate !== -1) {
        targetFormation[duplicate] = null;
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

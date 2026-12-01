// A match draft: one of LINEUP_TEAM_IDS (the game's team tabs 1–5), each pairing an
// enemy formation with the counter formation to field against it. A formation is 2 rows
// × 3 slots like the in-game match screen: indexes 0–2 are the front row (nearest the
// VS line), 3–5 the back row. Empty slots are null. Stored in Firestore `lineups/{id}`.
// Each filled slot carries the hero and the artifact equipped on them, so the artifact
// travels with the hero when slots are swapped.
export const LINEUP_TEAM_IDS = ['1', '2', '3', '4', '5'] as const;
export const LINEUP_SLOT_COUNT = 6;
export const LINEUP_ROW_SIZE = 3;

export type LineupTeamId = (typeof LINEUP_TEAM_IDS)[number];
export type LineupSide = 'enemy' | 'ally';

export interface DraftSlot {
  /** Hero slug. */
  hero: string;
  /** Equipped artifact name, as used in Hero.artifacts (e.g. "Hunter's Scythe"). */
  artifact?: string;
}

/** One entry per slot, null when empty. Always LINEUP_SLOT_COUNT long. */
export type Formation = (DraftSlot | null)[];

export interface Lineup {
  id: LineupTeamId;
  enemy: Formation;
  ally: Formation;
  notes?: string;
}

export function createEmptyFormation(): Formation {
  return Array.from({ length: LINEUP_SLOT_COUNT }, () => null);
}

export function createEmptyLineup(id: LineupTeamId): Lineup {
  return { id, enemy: createEmptyFormation(), ally: createEmptyFormation() };
}

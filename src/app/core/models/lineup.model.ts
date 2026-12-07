export const LINEUP_TEAM_IDS = ['1', '2', '3', '4', '5'] as const;
export const LINEUP_SLOT_COUNT = 6;
export const LINEUP_ROW_SIZE = 3;

export type LineupTeamId = (typeof LINEUP_TEAM_IDS)[number];
export type LineupSide = 'enemy' | 'ally';

export interface DraftSlot {
  hero: string;
  artifact?: string;
}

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

import { LineupSide } from '../../core/models/lineup.model';

export interface SlotRef {
  side: LineupSide;
  index: number;
}

/** What a drop list accepts drops for: one board slot, or the roster (= remove). */
export type DropTarget = SlotRef | 'roster';

/** Payload carried by every draggable: the hero, and the slot it came from (null = roster). */
export interface DragPayload {
  slug: string;
  from: SlotRef | null;
}

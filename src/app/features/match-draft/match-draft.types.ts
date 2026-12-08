import { LineupSide } from '../../core/models/lineup.model';

export interface SlotRef {
  side: LineupSide;
  index: number;
}

export interface DragPayload {
  slug: string;
  from: SlotRef | null;
}

export interface HeroChange {
  id: string;
  editor: string | null;
  at: Date | null;
  previous: Record<string, unknown> | null;
  next: Record<string, unknown>;
}

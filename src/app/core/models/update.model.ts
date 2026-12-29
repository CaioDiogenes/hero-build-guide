export interface AppUpdate {
  date: string;
  title: string;
  added?: string[];
  updated?: string[];
  sections: { heading: string; items: string[] }[];
}

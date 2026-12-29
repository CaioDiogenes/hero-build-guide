import { Observable } from 'rxjs';

import { HeroChange } from './hero-change.model';

export interface SessionUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export interface AuditedWrite {
  path: [collection: string, id: string];
  value: object;
  audit: { collection: string; target: Record<string, string> };
  allowed?: (exists: boolean, live: unknown) => boolean;
}

export interface FirebaseClient {
  user$: Observable<SessionUser | null>;
  collection$<T>(name: string, idField?: string): Observable<T[]>;
  exists$(collectionName: string, id: string): Observable<boolean>;
  signIn(): Promise<void>;
  signOut(): Promise<void>;
  write(write: AuditedWrite): Promise<boolean>;
  heroHistory(slug: string): Promise<HeroChange[]>;
}

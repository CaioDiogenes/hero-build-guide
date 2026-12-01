import { EnvironmentProviders, Provider } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { AuthService } from '../core/services/auth.service';
import { HeroService } from '../core/services/hero.service';
import { LineupService } from '../core/services/lineup.service';
import { LINEUP_TEAM_IDS, createEmptyLineup } from '../core/models/lineup.model';

// Stand-ins for the Firebase-backed services, so component specs never need a
// real Firebase app/Auth/Firestore. Signed out, not an editor, no heroes.
const fakeAuthService: Partial<AuthService> = {
  currentUser$: of(null),
  isEditor$: of(false),
  signInWithGoogle: async () => undefined,
  signOut: async () => undefined,
};

const fakeHeroService: Partial<HeroService> = {
  getHeroes: () => of([]),
  getHeroBySlug: () => of(undefined),
  getHeroesByFaction: () => of([]),
  getHeroNavigationBySlug: () => of(undefined),
  getDistinctValues: () => of([]),
  addHero: () => of(undefined),
  updateHero: () => of(undefined),
};

const fakeLineupService: Partial<LineupService> = {
  lineups$: of(LINEUP_TEAM_IDS.map((id) => createEmptyLineup(id))),
  saveLineup: async () => undefined,
};

export function provideTestServices(): (Provider | EnvironmentProviders)[] {
  return [
    provideRouter([]),
    provideHttpClient(),
    provideHttpClientTesting(),
    { provide: AuthService, useValue: fakeAuthService },
    { provide: HeroService, useValue: fakeHeroService },
    { provide: LineupService, useValue: fakeLineupService },
  ];
}

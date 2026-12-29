import { EnvironmentProviders, Provider } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { AuthService } from '../core/services/auth.service';
import { HeroService } from '../core/services/hero.service';
import { LineupService } from '../core/services/lineup.service';
import { ItemService } from '../core/services/item.service';
import { LINEUP_TEAM_IDS, createEmptyLineup } from '../core/models/lineup.model';

const fakeAuthService: Partial<AuthService> = {
  currentUser$: of(null),
  isEditor$: of(false),
  signedIn$: of(false),
  prepare: () => undefined,
  signInWithGoogle: async () => undefined,
  signOut: async () => undefined,
};

const fakeHeroService: Partial<HeroService> = {
  getHeroes: () => of([]),
  getHeroesByFaction: () => of([]),
  getHeroNavigationBySlug: () => of(undefined),
  getDistinctValues: () => of([]),
  addHero: async () => true,
  updateHero: async () => true,
  setHidden: async () => true,
  restoreHero: async () => true,
  getHistory: async () => [],
};

const fakeLineupService: Partial<LineupService> = {
  live$: of(true),
  lineups$: of(LINEUP_TEAM_IDS.map((id) => createEmptyLineup(id))),
  saveLineup: async () => undefined,
};

const fakeItemService = {
  saved: { stigmata: () => [], artifacts: () => [], collections: () => [], gems: () => [] },
  saveItem: async () => undefined,
};

export function provideTestServices(): (Provider | EnvironmentProviders)[] {
  return [
    provideRouter([]),
    provideHttpClient(),
    provideHttpClientTesting(),
    { provide: AuthService, useValue: fakeAuthService },
    { provide: HeroService, useValue: fakeHeroService },
    { provide: LineupService, useValue: fakeLineupService },
    { provide: ItemService, useValue: fakeItemService },
  ];
}

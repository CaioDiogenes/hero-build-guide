import { EnvironmentProviders, Provider } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { AuthService } from '../core/services/auth.service';
import { HeroService } from '../core/services/hero.service';
import { LineupService } from '../core/services/lineup.service';
import { StigmaService } from '../core/services/stigma.service';
import { LINEUP_TEAM_IDS, createEmptyLineup } from '../core/models/lineup.model';

const fakeAuthService: Partial<AuthService> = {
  currentUser$: of(null),
  isEditor$: of(false),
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
};

const fakeLineupService: Partial<LineupService> = {
  lineups$: of(LINEUP_TEAM_IDS.map((id) => createEmptyLineup(id))),
  saveLineup: async () => undefined,
};

const fakeStigmaService = {
  stigmata: () => [],
  saveStigma: async () => undefined,
};

export function provideTestServices(): (Provider | EnvironmentProviders)[] {
  return [
    provideRouter([]),
    provideHttpClient(),
    provideHttpClientTesting(),
    { provide: AuthService, useValue: fakeAuthService },
    { provide: HeroService, useValue: fakeHeroService },
    { provide: LineupService, useValue: fakeLineupService },
    { provide: StigmaService, useValue: fakeStigmaService },
  ];
}

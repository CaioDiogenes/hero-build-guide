import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { firstValueFrom, of } from 'rxjs';

import { Lineup } from '../models/lineup.model';
import { createTestHero } from '../../testing/test-hero';
import { AuthService } from './auth.service';
import { HeroService } from './hero.service';
import { ItemService } from './item.service';
import { LineupService } from './lineup.service';

const database = vi.hoisted(() => ({
  documents: {} as Record<string, object[]>,
  live: undefined as object | undefined,
  writes: [] as [string, object][],
}));

vi.mock('firebase/app', () => ({ initializeApp: () => ({}) }));

vi.mock('firebase/auth', () => ({
  getAuth: () => ({ currentUser: { uid: 'uid', email: 'editor@example.com' } }),
  onAuthStateChanged: () => () => undefined,
  GoogleAuthProvider: class {},
}));

vi.mock('firebase/firestore', () => ({
  initializeFirestore: () => ({}),
  persistentLocalCache: () => ({}),
  persistentMultipleTabManager: () => ({}),
  collection: (_: unknown, name: string) => name,
  onSnapshot: (name: string, next: (snapshot: object) => void) => {
    next({
      docs: (database.documents[name] ?? []).map((data) => ({
        id: (data as { id: string }).id,
        data: () => data,
      })),
    });

    return () => undefined;
  },
  doc: (parent: unknown, ...path: string[]) =>
    typeof parent === 'string' ? `${parent}/new` : path.join('/'),
  serverTimestamp: () => 'now',
  runTransaction: async (_: unknown, run: (transaction: object) => unknown) =>
    run({
      get: async () => ({ exists: () => !!database.live, data: () => database.live }),
      set: (path: string, value: object) => database.writes.push([path, value]),
    }),
}));

describe('Firestore writes', () => {
  const stamp = ['meta/content', { updatedAt: 'now' }];
  const audit = {
    editorUid: 'uid',
    editorEmail: 'editor@example.com',
    timestamp: 'now',
  };

  beforeEach(() => {
    database.documents = {};
    database.live = undefined;
    database.writes = [];
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        { provide: AuthService, useValue: { signedIn$: of(true), isEditor$: of(true) } },
      ],
    });
  });

  it('adds a hero with an audit entry and without undefined fields', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 28) });
    const hero = createTestHero({ addedAt: '2026-12-28' });

    expect(await TestBed.inject(HeroService).addHero({ ...hero, title: undefined })).toBe(true);
    vi.useRealTimers();
    expect(database.writes).toStrictEqual([
      ['heroes/anna', hero],
      ['heroEdits/new', { ...audit, heroSlug: 'anna', previousValue: null, newValue: hero }],
      stamp,
    ]);
  });

  it('never overwrites a hero when adding, nor creates one when updating', async () => {
    const heroes = TestBed.inject(HeroService);
    expect(await heroes.updateHero(createTestHero(), createTestHero())).toBe(false);

    database.live = { name: 'Old' };
    expect(await heroes.addHero(createTestHero())).toBe(false);
    expect(database.writes).toEqual([]);
  });

  it('keeps the previous value when updating a hero', async () => {
    const opened = createTestHero();
    database.live = { ...opened, placement: '-' };

    expect(
      await TestBed.inject(HeroService).updateHero(
        { ...opened, name: 'Annie' },
        { ...opened, placement: undefined },
      ),
    ).toBe(true);
    expect(database.writes[1][1]).toMatchObject({ previousValue: { placement: '-' } });
  });

  it('does not overwrite changes made since the hero was opened', async () => {
    database.live = createTestHero({ name: 'Changed elsewhere' });

    expect(await TestBed.inject(HeroService).updateHero(createTestHero(), createTestHero())).toBe(
      false,
    );
    expect(database.writes).toEqual([]);
  });

  it('hides a hero and can restore an earlier version of it', async () => {
    const current = createTestHero({ addedAt: '2026-11-30' });
    database.live = current;
    const heroes = TestBed.inject(HeroService);

    await heroes.setHidden(current, true);
    expect(database.writes[0][1]).toMatchObject({ hidden: true });

    database.writes = [];
    await heroes.restoreHero(current, { ...current, name: 'Before', image: 'unused' });
    expect(database.writes[0][1]).toStrictEqual({ ...current, name: 'Before' });
  });

  it('saves an item under its slug with an audit entry', async () => {
    const item = { name: "Cat's Eye", image: 'data:,new' };
    database.live = { name: "Cat's Eye", image: 'data:,old' };
    await TestBed.inject(ItemService).saveItem('gems', item);

    expect(database.writes).toStrictEqual([
      ['gems/cats-eye', item],
      [
        'itemEdits/new',
        { ...audit, itemPath: 'gems/cats-eye', previousValue: database.live, newValue: item },
      ],
      stamp,
    ]);
  });

  it('saves a lineup with an audit entry', async () => {
    const empty = Array.from({ length: 6 }, () => null);
    const ally = [{ hero: 'anna' }, ...empty.slice(1)];
    await TestBed.inject(LineupService).saveLineup({ id: '2', enemy: empty, ally, notes: ' ' });

    const newValue = { enemy: empty, ally };
    expect(database.writes).toStrictEqual([
      ['lineups/2', newValue],
      ['lineupEdits/new', { ...audit, lineupId: '2', previousValue: null, newValue }],
      stamp,
    ]);
  });

  it('reads all five teams and upgrades old slots', async () => {
    database.documents = { lineups: [{ id: '3', enemy: ['zeus'], ally: [] } as unknown as Lineup] };
    const lineups = await firstValueFrom(TestBed.inject(LineupService).lineups$);

    expect(lineups.map(({ id }) => id)).toEqual(['1', '2', '3', '4', '5']);
    expect(lineups[2].enemy).toEqual([{ hero: 'zeus' }, null, null, null, null, null]);
  });

  it('sorts heroes by name and finds the neighbours', async () => {
    database.documents = {
      heroes: ['Zeus', 'Anna', 'Max'].map((name) =>
        createTestHero({ slug: name.toLowerCase(), name }),
      ),
    };
    const navigation = await firstValueFrom(
      TestBed.inject(HeroService).getHeroNavigationBySlug('max'),
    );

    expect(navigation?.previousHero?.name).toBe('Anna');
    expect(navigation?.nextHero?.name).toBe('Zeus');
  });
});

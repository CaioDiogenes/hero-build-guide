import { TestBed } from '@angular/core/testing';
import { Auth } from '@angular/fire/auth';
import { Firestore } from '@angular/fire/firestore';
import { firstValueFrom, of } from 'rxjs';

import { Lineup } from '../models/lineup.model';
import { createTestHero } from '../../testing/test-hero';
import { HeroService } from './hero.service';
import { ItemService } from './item.service';
import { LineupService } from './lineup.service';

const database = vi.hoisted(() => ({
  documents: {} as Record<string, object[]>,
  live: undefined as object | undefined,
  writes: [] as [string, object][],
}));

vi.mock('@angular/fire/firestore', () => ({
  Firestore: class {},
  collection: (_: unknown, name: string) => name,
  collectionData: (name: string) => of(database.documents[name] ?? []),
  doc: (parent: unknown, ...path: string[]) =>
    typeof parent === 'string' ? `${parent}/new` : path.join('/'),
  serverTimestamp: () => 'now',
  runTransaction: (_: unknown, run: (transaction: object) => unknown) =>
    run({
      get: async () => ({ exists: () => !!database.live, data: () => database.live }),
      set: (path: string, value: object) => database.writes.push([path, value]),
    }),
}));

describe('Firestore writes', () => {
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
        { provide: Firestore, useValue: {} },
        {
          provide: Auth,
          useValue: { currentUser: { uid: 'uid', email: 'editor@example.com' } },
        },
      ],
    });
  });

  it('adds a hero with an audit entry and without undefined fields', async () => {
    const hero = createTestHero();

    expect(await TestBed.inject(HeroService).addHero({ ...hero, title: undefined })).toBe(true);
    expect(database.writes).toStrictEqual([
      ['heroes/anna', hero],
      ['heroEdits/new', { ...audit, heroSlug: 'anna', previousValue: null, newValue: hero }],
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

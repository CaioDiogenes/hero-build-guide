import { TestBed } from '@angular/core/testing';
import { lastValueFrom, of, throwError } from 'rxjs';

import { DraftHeroService } from './draft-hero.service';
import { GuideService } from './guide.service';
import { HeroService } from './hero.service';

const heroes = [
  { slug: 'rex', name: 'Rex', faction: 'technology', tier: 'S+', artifacts: ["Tyrant's Hammer"] },
];
const aHeroes = [
  { id: 'cheetah-girl', name: 'Cheetah Girl', image: 'data/assets/a-heroes/cheetah-girl.webp' },
  { id: 'zorro', name: 'Zorro' },
];

function setup(guide: unknown) {
  TestBed.configureTestingModule({
    providers: [
      { provide: HeroService, useValue: { getHeroes: () => of(heroes) } },
      { provide: GuideService, useValue: { getAHeroPveGuide: () => guide } },
    ],
  });

  return TestBed.inject(DraftHeroService);
}

describe('DraftHeroService', () => {
  it('merges regular heroes and A-heroes into one draftable list', async () => {
    const service = setup(of({ heroes: aHeroes }));
    // The list first emits before the A-hero guide loads; both sources complete here,
    // so the last emission is the fully merged list.
    const all = await lastValueFrom(service.draftHeroes$);

    expect(all.map((hero) => hero.slug)).toEqual([
      'rex',
      'a-hero:cheetah-girl',
      'a-hero:zorro',
      'a-hero:wolf',
    ]);

    const [rex, cheetah, zorro] = all;
    expect(rex).toMatchObject({ kind: 'hero', faction: 'technology', tier: 'S+' });
    expect(rex.artifacts).toEqual(["Tyrant's Hammer"]);
    expect(cheetah).toMatchObject({ kind: 'a-hero', name: 'Cheetah Girl', artifacts: [] });
    expect(cheetah.faction).toBeUndefined();
    expect(cheetah.imageUrl).toContain('data/assets/a-heroes/cheetah-girl.webp');
    expect(zorro.imageUrl).toBeUndefined();
  });

  it('still lists regular heroes when the A-hero guide fails to load', async () => {
    const service = setup(throwError(() => new Error('offline')));

    const list = await lastValueFrom(service.draftHeroes$);

    expect(list.map((hero) => hero.slug)).toEqual(['rex', 'a-hero:wolf']);
  });
});

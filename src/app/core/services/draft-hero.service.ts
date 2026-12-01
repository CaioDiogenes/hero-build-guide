import { Injectable, inject } from '@angular/core';
import { Observable, catchError, combineLatest, map, of, shareReplay, startWith } from 'rxjs';

import EXTRA_A_HEROES from '../constants/extra-a-heroes.json';
import { A_HERO_SLUG_PREFIX, DraftHero } from '../models/draft-hero.model';
import { AHeroPveEntry } from '../models/guide.model';
import { Hero } from '../models/hero.model';
import { AppPathService } from './app-path.service';
import { GuideService } from './guide.service';
import { HeroImageService } from './hero-image.service';
import { HeroService } from './hero.service';

// Everything draftable on the match draft board: regular heroes plus the A-heroes from
// the A-Hero PVE guide, in one list, plus draft-only A-heroes the guide doesn't cover
// (core/constants/extra-a-heroes.json). If the A-hero guide fails to load, the board still
// works with the rest.
@Injectable({
  providedIn: 'root',
})
export class DraftHeroService {
  private readonly appPath = inject(AppPathService);
  private readonly heroImages = inject(HeroImageService);

  readonly draftHeroes$: Observable<DraftHero[]> = combineLatest([
    inject(HeroService).getHeroes(),
    inject(GuideService)
      .getAHeroPveGuide()
      .pipe(
        map((guide) => guide.heroes),
        catchError(() => of([] as AHeroPveEntry[])),
        startWith([] as AHeroPveEntry[]),
      ),
  ]).pipe(
    map(([heroes, aHeroes]) => [
      ...heroes.map((hero) => this.fromHero(hero)),
      ...aHeroes.map((aHero) => this.fromAHero(aHero)),
      ...EXTRA_A_HEROES.filter((extra) => !aHeroes.some((aHero) => aHero.id === extra.id)).map(
        (extra) => this.fromAHero(extra),
      ),
    ]),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  private fromHero(hero: Hero): DraftHero {
    return {
      slug: hero.slug,
      name: hero.name,
      kind: 'hero',
      faction: hero.faction,
      tier: hero.tier,
      artifacts: hero.artifacts,
      imageUrl: this.heroImages.getImageUrl(hero.slug),
    };
  }

  private fromAHero(aHero: Pick<AHeroPveEntry, 'id' | 'name' | 'image'>): DraftHero {
    return {
      slug: `${A_HERO_SLUG_PREFIX}${aHero.id}`,
      name: aHero.name,
      kind: 'a-hero',
      artifacts: [],
      imageUrl: aHero.image ? this.appPath.getUrl(aHero.image) : undefined,
    };
  }
}

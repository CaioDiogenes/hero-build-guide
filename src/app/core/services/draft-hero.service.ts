import { Injectable, inject } from '@angular/core';
import { Observable, catchError, combineLatest, map, of, shareReplay, startWith } from 'rxjs';

import { A_HERO_SLUG_PREFIX, DraftHero } from '../models/draft-hero.model';
import { AHeroPveEntry } from '../models/guide.model';
import { Hero } from '../models/hero.model';
import { AppPathService } from './app-path.service';
import { GuideService } from './guide.service';
import { HeroImageService } from './hero-image.service';
import { HeroService } from './hero.service';

// Everything draftable on the match draft board: regular heroes plus the A-heroes from
// the A-Hero PVE guide, in one list. If the A-hero guide fails to load, the board still
// works with regular heroes only.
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

  private fromAHero(aHero: AHeroPveEntry): DraftHero {
    return {
      slug: `${A_HERO_SLUG_PREFIX}${aHero.id}`,
      name: aHero.name,
      kind: 'a-hero',
      artifacts: [],
      imageUrl: aHero.image ? this.appPath.getUrl(aHero.image) : undefined,
    };
  }
}

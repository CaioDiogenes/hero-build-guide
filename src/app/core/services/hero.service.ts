import { Injectable, inject } from '@angular/core';
import { Firestore, collection, collectionData } from '@angular/fire/firestore';
import { Observable, map, shareReplay } from 'rxjs';

import { HeroFaction } from '../models/faction.model';
import { HeroNavigation } from '../models/hero-navigation.model';
import { Hero } from '../models/hero.model';
import { AuditedWriteService } from './audited-write.service';

@Injectable({
  providedIn: 'root',
})
export class HeroService {
  private readonly audited = inject(AuditedWriteService);

  private readonly heroes$ = collectionData(collection(inject(Firestore), 'heroes')).pipe(
    map((heroes) =>
      (heroes as Hero[]).sort((first, second) => first.name.localeCompare(second.name)),
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  getHeroes(): Observable<Hero[]> {
    return this.heroes$;
  }

  getHeroesByFaction(faction: HeroFaction): Observable<Hero[]> {
    return this.heroes$.pipe(map((heroes) => heroes.filter((hero) => hero.faction === faction)));
  }

  getDistinctValues(selector: (hero: Hero) => string[]): Observable<string[]> {
    return this.heroes$.pipe(
      map((heroes) =>
        [...new Set(heroes.flatMap(selector))].sort((first, second) => first.localeCompare(second)),
      ),
    );
  }

  getHeroNavigationBySlug(slug: string): Observable<HeroNavigation | undefined> {
    return this.heroes$.pipe(
      map((heroes) => {
        const index = heroes.findIndex((hero) => hero.slug === slug);

        return index === -1
          ? undefined
          : {
              hero: heroes[index],
              previousHero: heroes[index - 1],
              nextHero: heroes[index + 1],
            };
      }),
    );
  }

  addHero(hero: Hero): Promise<boolean> {
    return this.write(hero, true);
  }

  updateHero(hero: Hero): Promise<boolean> {
    return this.write(hero, false);
  }

  private write(hero: Hero, isNew: boolean): Promise<boolean> {
    return this.audited.write({
      path: ['heroes', hero.slug],
      value: stripUndefined(hero),
      audit: { collection: 'heroEdits', target: { heroSlug: hero.slug } },
      allowed: (exists) => exists !== isNew,
    });
  }
}

function stripUndefined<T extends object>(value: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(value).filter(([, fieldValue]) => fieldValue !== undefined),
  ) as Partial<T>;
}

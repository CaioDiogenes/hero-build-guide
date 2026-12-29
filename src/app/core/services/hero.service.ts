import { Injectable, inject } from '@angular/core';
import { Observable, combineLatest, map, shareReplay } from 'rxjs';

import { AuditedWrite } from '../models/firebase-client.model';
import { HeroChange } from '../models/hero-change.model';
import { HeroFaction } from '../models/faction.model';
import { HeroNavigation } from '../models/hero-navigation.model';
import { Hero } from '../models/hero.model';
import { isSameData, restoredHero, today, withoutPlaceholders } from '../utils/hero.util';
import { compareNames } from '../utils/text-search.util';
import { AuditedWriteService } from './audited-write.service';
import { AuthService } from './auth.service';
import { ContentService } from './content.service';
import { FirebaseService } from './firebase.service';

@Injectable({
  providedIn: 'root',
})
export class HeroService {
  private readonly audited = inject(AuditedWriteService);

  private readonly firebase = inject(FirebaseService);

  private readonly stored$ = inject(ContentService)
    .watch<Hero>('heroes', (snapshot) => snapshot.heroes)
    .pipe(map(({ docs }) => docs.map(withoutPlaceholders).sort(compareNames)));

  private readonly heroes$ = combineLatest([this.stored$, inject(AuthService).isEditor$]).pipe(
    map(([heroes, isEditor]) => (isEditor ? heroes : heroes.filter((hero) => !hero.hidden))),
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
    return this.write({ ...hero, addedAt: today() }, (exists) => !exists);
  }

  updateHero(hero: Hero, opened: Hero): Promise<boolean> {
    return this.write(
      hero,
      (exists, live) => exists && isSameData(withoutPlaceholders(live as Hero), opened),
    );
  }

  setHidden(hero: Hero, hidden: boolean): Promise<boolean> {
    return this.updateHero({ ...hero, hidden: hidden || undefined }, hero);
  }

  restoreHero(current: Hero, previous: Record<string, unknown>): Promise<boolean> {
    return this.updateHero(restoredHero(current, previous), current);
  }

  async getHistory(slug: string): Promise<HeroChange[]> {
    const client = await this.firebase.load();

    return client.heroHistory(slug);
  }

  private write(hero: Hero, allowed: AuditedWrite['allowed']): Promise<boolean> {
    return this.audited.write({
      path: ['heroes', hero.slug],
      value: stripUndefined(hero),
      audit: { collection: 'heroEdits', target: { heroSlug: hero.slug } },
      allowed,
    });
  }
}

function stripUndefined<T extends object>(value: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(value).filter(([, fieldValue]) => fieldValue !== undefined),
  ) as Partial<T>;
}

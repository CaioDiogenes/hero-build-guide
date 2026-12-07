import { Injectable, Injector, inject, runInInjectionContext } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  runTransaction,
  serverTimestamp,
} from '@angular/fire/firestore';
import { Observable, map, shareReplay } from 'rxjs';

import { HeroFaction } from '../models/faction.model';
import { HeroNavigation } from '../models/hero-navigation.model';
import { Hero } from '../models/hero.model';

@Injectable({
  providedIn: 'root',
})
export class HeroService {
  private readonly firestore = inject(Firestore);
  private readonly auth = inject(Auth);
  private readonly injector = inject(Injector);

  private readonly heroes$ = collectionData(collection(this.firestore, 'heroes')).pipe(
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
    return runInInjectionContext(this.injector, () => {
      const heroRef = doc(this.firestore, 'heroes', hero.slug);
      const editRef = doc(collection(this.firestore, 'heroEdits'));
      const editor = this.auth.currentUser;
      const newValue = stripUndefined(hero);

      return runTransaction(this.firestore, async (transaction) => {
        const live = await transaction.get(heroRef);

        if (live.exists() === isNew) {
          return false;
        }

        transaction.set(heroRef, newValue);
        transaction.set(editRef, {
          heroSlug: hero.slug,
          editorUid: editor?.uid ?? null,
          editorEmail: editor?.email ?? null,
          previousValue: live.data() ?? null,
          newValue,
          timestamp: serverTimestamp(),
        });

        return true;
      });
    });
  }
}

function stripUndefined<T extends object>(value: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(value).filter(([, fieldValue]) => fieldValue !== undefined),
  ) as Partial<T>;
}

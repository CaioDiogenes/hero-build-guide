import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { catchError, filter, of } from 'rxjs';

import { Hero } from '../../core/models/hero.model';
import { HeroImageService } from '../../core/services/hero-image.service';
import { HeroService } from '../../core/services/hero.service';
import { createSuggestionList } from '../../core/utils/suggestion-list';
import { FactionIcon } from '../../shared/components/faction-icon/faction-icon';
import { TierBadge } from '../../shared/components/tier-badge/tier-badge';

const MAX_SUGGESTIONS = 6;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-hero-search',
  imports: [FactionIcon, TierBadge],
  templateUrl: './hero-search.html',
  styleUrl: './hero-search.scss',
  host: {
    '(focusout)': 'onFocusOut($event)',
  },
})
export class HeroSearch {
  private readonly router = inject(Router);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly heroImageService = inject(HeroImageService);

  private readonly heroes = toSignal(
    inject(HeroService)
      .getHeroes()
      .pipe(catchError(() => of([]))),
    { initialValue: [] },
  );

  readonly query = signal('');

  readonly suggestions = computed(() => {
    const term = this.query().trim().toLowerCase();

    if (!term) {
      return [];
    }

    return this.heroes()
      .filter(
        (hero) =>
          hero.name.toLowerCase().includes(term) || hero.title?.toLowerCase().includes(term),
      )
      .sort(
        (first, second) =>
          Number(!first.name.toLowerCase().startsWith(term)) -
            Number(!second.name.toLowerCase().startsWith(term)) ||
          first.name.localeCompare(second.name),
      )
      .slice(0, MAX_SUGGESTIONS);
  });

  readonly list = createSuggestionList(this.suggestions, (active) =>
    active ? this.selectHero(active) : this.showAllResults(),
  );

  readonly showPanel = computed(() => this.list.open() && this.query().trim().length > 0);

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe(() => {
        const tree = this.router.parseUrl(this.router.url);
        const onDirectory = (tree.root.children['primary']?.segments.length ?? 0) === 0;

        this.query.set(onDirectory ? (tree.queryParamMap.get('search') ?? '') : '');
        this.list.close();
      });
  }

  portraitFor(hero: Hero): string {
    return this.heroImageService.getImageUrl(hero);
  }

  optionId(index: number): string {
    return `hero-search-option-${index}`;
  }

  onInput(value: string): void {
    this.query.set(value);
    this.list.show();
  }

  selectHero(hero: Hero): void {
    this.list.close();
    void this.router.navigate(['/heroes', hero.slug]);
  }

  showAllResults(): void {
    const search = this.query().trim();

    this.list.close();
    void this.router.navigate(['/'], {
      queryParams: { search: search || null },
      queryParamsHandling: 'merge',
    });
  }

  onFocusOut(event: FocusEvent): void {
    if (!this.elementRef.nativeElement.contains(event.relatedTarget as Node | null)) {
      this.list.close();
    }
  }
}

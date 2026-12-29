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
import { includesText, normalizeText, rankByName } from '../../core/utils/text-search.util';
import { FactionIcon } from '../../shared/components/faction-icon/faction-icon';
import { Portrait } from '../../shared/components/portrait/portrait';
import { TierBadge } from '../../shared/components/tier-badge/tier-badge';

const MAX_SUGGESTIONS = 6;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-hero-search',
  imports: [FactionIcon, Portrait, TierBadge],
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
  readonly onDirectory = signal(this.isOnDirectory());

  readonly suggestions = computed(() => {
    const term = this.query();

    if (this.onDirectory() || !normalizeText(term)) {
      return [];
    }

    const matches = this.heroes().filter((hero) => includesText(term, [hero.name, hero.title]));

    return rankByName(matches, term).slice(0, MAX_SUGGESTIONS);
  });

  readonly list = createSuggestionList(this.suggestions, (active) =>
    active ? this.selectHero(active) : this.showAllResults(),
  );

  readonly showPanel = computed(
    () => !this.onDirectory() && this.list.open() && this.query().trim().length > 0,
  );

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe(() => {
        const onDirectory = this.isOnDirectory();
        const search = this.router.parseUrl(this.router.url).queryParamMap.get('search');

        this.onDirectory.set(onDirectory);
        this.query.set(onDirectory ? (search ?? '') : '');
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

    if (this.onDirectory()) {
      this.filterDirectory(value);
    } else {
      this.list.show();
    }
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

  private isOnDirectory(): boolean {
    const tree = this.router.parseUrl(this.router.url);

    return (tree.root.children['primary']?.segments.length ?? 0) === 0;
  }

  private filterDirectory(value: string): void {
    void this.router.navigate(['/'], {
      queryParams: { search: value.trim() ? value : null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
      scroll: 'manual',
    });
  }

  onFocusOut(event: FocusEvent): void {
    if (!this.elementRef.nativeElement.contains(event.relatedTarget as Node | null)) {
      this.list.close();
    }
  }
}

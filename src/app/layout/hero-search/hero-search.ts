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
import { filter } from 'rxjs';

import { Hero } from '../../core/models/hero.model';
import { HeroImageService } from '../../core/services/hero-image.service';
import { HeroService } from '../../core/services/hero.service';
import { FactionIcon } from '../../shared/components/faction-icon/faction-icon';
import { TierBadge } from '../../shared/components/tier-badge/tier-badge';

const MAX_SUGGESTIONS = 6;

// Header search: suggests matching heroes while typing (click/Enter on one opens
// it), and a plain Enter shows every match on the home directory via ?search=,
// which HeroDirectory reads. While on the directory, the box mirrors its ?search=.
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-hero-search',
  imports: [FactionIcon, TierBadge],
  templateUrl: './hero-search.html',
  styleUrl: './hero-search.scss',
  host: {
    '(document:click)': 'onDocumentClick($event)',
  },
})
export class HeroSearch {
  private readonly router = inject(Router);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly heroImageService = inject(HeroImageService);

  private readonly heroes = toSignal(inject(HeroService).getHeroes(), { initialValue: [] });

  readonly query = signal('');
  readonly open = signal(false);
  readonly activeIndex = signal(-1);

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

  readonly showPanel = computed(() => this.open() && this.query().trim().length > 0);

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
        this.close();
      });
  }

  portraitFor(hero: Hero): string {
    return this.heroImageService.getImageUrl(hero.slug);
  }

  optionId(index: number): string {
    return `hero-search-option-${index}`;
  }

  onInput(value: string): void {
    this.query.set(value);
    this.activeIndex.set(-1);
    this.open.set(true);
  }

  onKeydown(event: KeyboardEvent): void {
    const count = this.suggestions().length;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.open.set(true);
        this.activeIndex.set(count ? (this.activeIndex() + 1) % count : -1);
        break;

      case 'ArrowUp':
        event.preventDefault();
        this.activeIndex.set(count ? (this.activeIndex() - 1 + count) % count : -1);
        break;

      case 'Enter': {
        event.preventDefault();
        const active = this.suggestions()[this.activeIndex()];

        if (active) {
          this.selectHero(active);
        } else {
          this.showAllResults();
        }
        break;
      }

      case 'Escape':
        this.close();
        break;
    }
  }

  selectHero(hero: Hero): void {
    this.close();
    void this.router.navigate(['/heroes', hero.slug]);
  }

  showAllResults(): void {
    const search = this.query().trim();

    this.close();
    void this.router.navigate(['/'], {
      queryParams: { search: search || null },
      queryParamsHandling: 'merge',
    });
  }

  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.close();
    }
  }

  private close(): void {
    this.open.set(false);
    this.activeIndex.set(-1);
  }
}

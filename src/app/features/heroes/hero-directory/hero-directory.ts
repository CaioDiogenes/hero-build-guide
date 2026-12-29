import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, of } from 'rxjs';

import { HeroFilterState } from '../../../core/models/hero-filter.model';
import { DirectoryStateService } from '../../../core/services/directory-state.service';
import { HeroService } from '../../../core/services/hero.service';
import {
  DEFAULT_HERO_FILTERS,
  filterHeroes,
  isSameHeroFilters,
  parseHeroFilters,
} from '../../../core/utils/hero-filter.util';
import { injectIsEditor } from '../../../core/utils/is-editor';
import { StatusMessage } from '../../../shared/components/status-message/status-message';
import { HeroAdd } from '../hero-add/hero-add';
import { HeroCard } from '../hero-card/hero-card';
import { HeroFilters } from '../hero-filters/hero-filters';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-hero-directory',
  imports: [HeroAdd, HeroCard, HeroFilters, StatusMessage],
  templateUrl: './hero-directory.html',
  styleUrl: './hero-directory.scss',
})
export class HeroDirectory {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly state = inject(DirectoryStateService);

  readonly isEditor = injectIsEditor();
  readonly showAddModal = signal(false);

  readonly filters = signal(parseHeroFilters(this.route.snapshot.queryParamMap), {
    equal: isSameHeroFilters,
  });

  readonly heroes = toSignal(
    inject(HeroService)
      .getHeroes()
      .pipe(catchError(() => of(null))),
  );

  readonly visibleHeroes = computed(() => filterHeroes(this.heroes() ?? [], this.filters()));

  constructor() {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed())
      .subscribe((params) => this.filters.set(parseHeroFilters(params)));

    this.route.queryParams
      .pipe(takeUntilDestroyed())
      .subscribe((params) => this.state.queryParams.set(params));
  }

  applyFilters(filters: HeroFilterState): void {
    this.filters.set(filters);

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        search: filters.search || null,
        faction: filters.faction || null,
        tier: filters.tier || null,
        type: filters.type || null,
        sort: filters.sort === DEFAULT_HERO_FILTERS.sort ? null : filters.sort,
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
      scroll: 'manual',
    });
  }

  clearFilters(): void {
    this.applyFilters(DEFAULT_HERO_FILTERS);
  }
}

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { debounceTime } from 'rxjs';

import {
  HERO_FACTION_OPTIONS,
  HERO_TIER_OPTIONS,
  HERO_TYPE_OPTIONS,
} from '../../../core/constants/hero-options';
import { HeroFilterState } from '../../../core/models/hero-filter.model';
import { DEFAULT_HERO_FILTERS, HERO_SORT_OPTIONS } from '../../../core/utils/hero-filter.util';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-hero-filters',
  imports: [ReactiveFormsModule],
  templateUrl: './hero-filters.html',
  styleUrl: './hero-filters.scss',
})
export class HeroFilters {
  readonly filters = input.required<HeroFilterState>();
  readonly filtersChanged = output<HeroFilterState>();

  readonly open = signal(false);
  readonly activeCount = computed(() => {
    const { faction, tier, type, sort } = this.filters();

    return [faction, tier, type, sort !== DEFAULT_HERO_FILTERS.sort].filter(Boolean).length;
  });

  readonly factionOptions = HERO_FACTION_OPTIONS;
  readonly tierOptions = HERO_TIER_OPTIONS;
  readonly typeOptions = HERO_TYPE_OPTIONS;
  readonly sortOptions = HERO_SORT_OPTIONS;

  readonly form = inject(NonNullableFormBuilder).group(DEFAULT_HERO_FILTERS);

  constructor() {
    effect(() => this.form.setValue(this.filters(), { emitEvent: false }));

    this.form.valueChanges
      .pipe(debounceTime(150), takeUntilDestroyed())
      .subscribe(() => this.filtersChanged.emit(this.form.getRawValue()));
  }

  clearFilters(): void {
    this.form.setValue(DEFAULT_HERO_FILTERS);
  }
}

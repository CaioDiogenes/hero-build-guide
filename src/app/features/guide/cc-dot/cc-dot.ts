import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { combineLatest, map, startWith } from 'rxjs';
import { ControlRestriction } from '../../../core/models/guide.model';
import { GuideService } from '../../../core/services/guide.service';
import { toGuideResult } from '../../../core/utils/guide-result';
import { includesText } from '../../../core/utils/text-search.util';
import { Chip } from '../../../shared/components/chip/chip';
import { Panel } from '../../../shared/components/panel/panel';
import { StatusMessage } from '../../../shared/components/status-message/status-message';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-cc-dot',
  imports: [AsyncPipe, ReactiveFormsModule, Chip, Panel, StatusMessage],
  templateUrl: './cc-dot.html',
  styleUrl: './cc-dot.scss',
})
export class CcDot {
  private readonly guideService = inject(GuideService);

  readonly searchControl = new FormControl('', {
    nonNullable: true,
  });

  readonly restrictionControl = new FormControl<ControlRestriction | ''>('', {
    nonNullable: true,
  });

  readonly restrictionOptions: ControlRestriction[] = [
    'Basic',
    'Ultimate',
    'Basic and Ultimate',
    'Other',
  ];

  private readonly guideResult$ = this.guideService.getCrowdControlDotGuide().pipe(toGuideResult);

  private readonly search$ = this.searchControl.valueChanges.pipe(
    startWith(this.searchControl.getRawValue()),
  );

  private readonly restriction$ = this.restrictionControl.valueChanges.pipe(
    startWith(this.restrictionControl.getRawValue()),
  );

  readonly viewModel$ = combineLatest([this.guideResult$, this.search$, this.restriction$]).pipe(
    map(([{ guide, error }, search, restriction]) => ({
      guide,
      error,
      crowdControl: (guide?.crowdControl ?? []).filter(
        (effect) =>
          (!restriction || effect.restriction === restriction) &&
          includesText(search, [
            effect.name,
            effect.description,
            effect.restriction,
            ...(effect.additionalEffects ?? []),
          ]),
      ),
      damageOverTime: (guide?.damageOverTime ?? []).filter((effect) =>
        includesText(search, [effect.name, effect.source, effect.timing, ...(effect.notes ?? [])]),
      ),
    })),
  );

  clearFilters(): void {
    this.searchControl.setValue('');
    this.restrictionControl.setValue('');
  }
}

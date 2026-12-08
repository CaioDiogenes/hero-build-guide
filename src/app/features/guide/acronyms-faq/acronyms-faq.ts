import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { combineLatest, map, startWith } from 'rxjs';
import { GuideAcronym } from '../../../core/models/guide.model';
import { GuideService } from '../../../core/services/guide.service';
import { toGuideResult } from '../../../core/utils/guide-result';
import { includesText } from '../../../core/utils/text-search.util';
import { Chip } from '../../../shared/components/chip/chip';
import { Panel } from '../../../shared/components/panel/panel';
import { StatusMessage } from '../../../shared/components/status-message/status-message';

type AcronymCategory = GuideAcronym['category'];

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-acronyms-faq',
  imports: [AsyncPipe, ReactiveFormsModule, Chip, Panel, StatusMessage],
  templateUrl: './acronyms-faq.html',
  styleUrl: './acronyms-faq.scss',
})
export class AcronymsFaq {
  private readonly guideService = inject(GuideService);

  readonly searchControl = new FormControl('', {
    nonNullable: true,
  });

  readonly categoryControl = new FormControl<AcronymCategory | ''>('', {
    nonNullable: true,
  });

  readonly categoryOptions: AcronymCategory[] = ['Role', 'Combat', 'Game mode', 'Attack'];

  private readonly guideResult$ = this.guideService.getAcronymFaqGuide().pipe(toGuideResult);

  private readonly search$ = this.searchControl.valueChanges.pipe(
    startWith(this.searchControl.getRawValue()),
  );

  private readonly category$ = this.categoryControl.valueChanges.pipe(
    startWith(this.categoryControl.getRawValue()),
  );

  readonly viewModel$ = combineLatest([this.guideResult$, this.search$, this.category$]).pipe(
    map(([{ guide, error }, search, category]) => ({
      guide,
      error,
      acronyms: (guide?.acronyms ?? []).filter(
        (entry) =>
          (!category || entry.category === category) &&
          includesText(search, [entry.term, entry.meaning, entry.description, entry.category]),
      ),
      faq: (guide?.faq ?? []).filter((entry) =>
        includesText(search, [entry.question, ...entry.answer, ...(entry.relatedTerms ?? [])]),
      ),
    })),
  );

  clearFilters(): void {
    this.searchControl.setValue('');
    this.categoryControl.setValue('');
  }
}

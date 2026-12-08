import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { combineLatest, map, startWith } from 'rxjs';
import { AHeroUtility, AHeroPveEntry } from '../../../core/models/guide.model';
import { AppPathService } from '../../../core/services/app-path.service';
import { GuideService } from '../../../core/services/guide.service';
import { toGuideResult } from '../../../core/utils/guide-result';
import { includesText } from '../../../core/utils/text-search.util';
import { Chip } from '../../../shared/components/chip/chip';
import { Panel } from '../../../shared/components/panel/panel';
import { StatusMessage } from '../../../shared/components/status-message/status-message';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-a-hero-pve',
  imports: [AsyncPipe, ReactiveFormsModule, Chip, Panel, StatusMessage],
  templateUrl: './a-hero-pve.html',
  styleUrl: './a-hero-pve.scss',
})
export class AHeroPve {
  private readonly guideService = inject(GuideService);
  private readonly appPath = inject(AppPathService);

  readonly failedImages = signal<ReadonlySet<string>>(new Set());

  readonly utilityOptions: AHeroUtility[] = [
    'Healing',
    'Healing Reduction',
    'Attack Buff',
    'Armor Buff',
    'Speed Buff',
    'Damage Reduction',
    'Energy Drain',
    'Stun',
    'Freeze',
    'Crowd Control',
  ];

  readonly filterForm = new FormGroup({
    search: new FormControl('', {
      nonNullable: true,
    }),
    utility: new FormControl<AHeroUtility | ''>('', {
      nonNullable: true,
    }),
  });

  private readonly filters$ = this.filterForm.valueChanges.pipe(
    startWith(null),
    map(() => this.filterForm.getRawValue()),
  );

  private readonly guideResult$ = this.guideService.getAHeroPveGuide().pipe(toGuideResult);

  readonly viewModel$ = combineLatest([this.guideResult$, this.filters$]).pipe(
    map(([{ guide, error }, { search, utility }]) => ({
      guide,
      error,
      totalHeroes: guide?.heroes.length ?? 0,
      heroes: (guide?.heroes ?? []).filter(
        (hero) =>
          (!utility || hero.utilities.includes(utility)) &&
          includesText(search, [hero.name, hero.description, ...hero.utilities]),
      ),
    })),
  );

  imageUrl(hero: AHeroPveEntry): string | undefined {
    return hero.image && !this.failedImages().has(hero.id)
      ? this.appPath.getUrl(hero.image)
      : undefined;
  }

  onImageError(hero: AHeroPveEntry): void {
    this.failedImages.update((failed) => new Set(failed).add(hero.id));
  }

  clearFilters(): void {
    this.filterForm.setValue({
      search: '',
      utility: '',
    });
  }
}

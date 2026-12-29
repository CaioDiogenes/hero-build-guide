import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';

import { Hero } from '../../core/models/hero.model';
import { GuideService } from '../../core/services/guide.service';
import { HeroImageService } from '../../core/services/hero-image.service';
import { HeroService } from '../../core/services/hero.service';
import { toGuideResult } from '../../core/utils/guide-result';
import { Portrait } from '../../shared/components/portrait/portrait';
import { StatusMessage } from '../../shared/components/status-message/status-message';

const DATE_FORMAT = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' });

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-updates',
  imports: [RouterLink, Portrait, StatusMessage],
  templateUrl: './updates.html',
  styleUrl: './updates.scss',
})
export class Updates {
  private readonly images = inject(HeroImageService);

  readonly result = toSignal(inject(GuideService).getUpdates().pipe(toGuideResult));

  private readonly heroes = toSignal(
    inject(HeroService)
      .getHeroes()
      .pipe(catchError(() => of<Hero[]>([]))),
    { initialValue: [] },
  );

  readonly entries = computed(() => {
    const bySlug = new Map(this.heroes().map((hero) => [hero.slug, hero]));
    const cardsFor = (slugs: string[] = []) =>
      slugs.flatMap((slug) => {
        const hero = bySlug.get(slug);

        return hero ? [{ slug, name: hero.name, image: this.images.getImageUrl(hero) }] : [];
      });

    return this.result()?.guide?.map((update) => ({
      ...update,
      day: DATE_FORMAT.format(new Date(`${update.date}T00:00`)),
      heroGroups: [
        { heading: 'New heroes', heroes: cardsFor(update.added) },
        { heading: 'Updated builds', heroes: cardsFor(update.updated) },
      ].filter((group) => group.heroes.length),
    }));
  });
}

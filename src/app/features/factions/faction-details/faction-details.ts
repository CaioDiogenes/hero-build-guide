import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { map, switchMap, of, catchError, tap } from 'rxjs';
import { getFactionBySlug } from '../../../core/constants/factions';
import { HERO_TIER_OPTIONS } from '../../../core/constants/hero-options';
import { Hero } from '../../../core/models/hero.model';
import { HeroService } from '../../../core/services/hero.service';
import { HeroCard } from '../../heroes/hero-card/hero-card';
import { FactionBadge } from '../../../shared/components/faction-badge/faction-badge';
import { FactionIcon } from '../../../shared/components/faction-icon/faction-icon';
import { StatusMessage } from '../../../shared/components/status-message/status-message';
import { TierBadge } from '../../../shared/components/tier-badge/tier-badge';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-faction-detail',
  imports: [AsyncPipe, RouterLink, FactionBadge, FactionIcon, HeroCard, StatusMessage, TierBadge],
  templateUrl: './faction-details.html',
  styleUrl: './faction-details.scss',
})
export class FactionDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly heroService = inject(HeroService);
  private readonly title = inject(Title);

  readonly viewModel$ = this.route.paramMap.pipe(
    switchMap((params) => {
      const faction = getFactionBySlug(params.get('slug') ?? '');
      const heroes$ = faction ? this.heroService.getHeroesByFaction(faction.id) : of([]);

      return heroes$.pipe(
        map((heroes) => ({ faction, heroes, error: false })),
        catchError(() => of({ faction, heroes: [] as Hero[], error: true })),
      );
    }),
    map((result) => ({ ...result, tierSummary: this.createTierSummary(result.heroes) })),
    tap(({ faction }) =>
      this.title.setTitle(`${faction?.name ?? 'Faction Not Found'} | Hero Build Guide`),
    ),
  );

  private createTierSummary(heroes: Hero[]) {
    return HERO_TIER_OPTIONS.map(({ value: tier }) => ({
      tier,
      count: heroes.filter((hero) => hero.tier === tier).length,
    }));
  }
}

import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Hero } from '../../../core/models/hero.model';
import { HeroImageService } from '../../../core/services/hero-image.service';
import { Chip } from '../../../shared/components/chip/chip';
import { FactionBadge } from '../../../shared/components/faction-badge/faction-badge';
import { Portrait } from '../../../shared/components/portrait/portrait';
import { TierBadge } from '../../../shared/components/tier-badge/tier-badge';
import { RouterLink } from '@angular/router';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-hero-card',
  templateUrl: './hero-card.html',
  imports: [Chip, FactionBadge, Portrait, TierBadge, RouterLink],
  styleUrl: './hero-card.scss',
})
export class HeroCard {
  readonly hero = input.required<Hero>();
  private readonly heroImages = inject(HeroImageService);

  readonly image = computed(() => this.heroImages.getImageUrl(this.hero()));
}

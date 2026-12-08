import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';

import { DraftHero } from '../../../core/models/draft-hero.model';
import { ItemImageService } from '../../../core/services/item-image.service';
import { createImageFallback } from '../../../core/utils/image-fallback';
import { FactionIcon } from '../../../shared/components/faction-icon/faction-icon';
import { TierBadge } from '../../../shared/components/tier-badge/tier-badge';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-draft-hero-card',
  imports: [FactionIcon, TierBadge],
  templateUrl: './draft-hero-card.html',
  styleUrl: './draft-hero-card.scss',
  host: {
    '[attr.data-faction]': 'hero().faction ?? null',
    '[class.draft-hero-card--compact]': 'compact()',
  },
})
export class DraftHeroCard {
  private readonly itemImages = inject(ItemImageService);

  readonly hero = input.required<DraftHero>();
  readonly compact = input(false);
  readonly artifact = input<string>();

  readonly artifactIcon = computed(() => {
    const artifact = this.artifact();

    return artifact ? this.itemImages.getImageUrl('artifacts', artifact) : undefined;
  });

  readonly fallback = createImageFallback();

  constructor() {
    effect(() => {
      this.hero();
      this.fallback.reset();
    });
  }
}

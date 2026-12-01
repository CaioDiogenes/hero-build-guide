import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';

import { DraftHero } from '../../../core/models/draft-hero.model';
import { ArtifactImageService } from '../../../core/services/artifact-image.service';
import { createImageFallback } from '../../../core/utils/image-fallback';
import { FactionIcon } from '../../../shared/components/faction-icon/faction-icon';
import { TierBadge } from '../../../shared/components/tier-badge/tier-badge';

// Slanted, gold-framed hero card modelled on the in-game match screen: portrait,
// faction emblem top-left, tier bottom-right (an "A-Hero" label for A-heroes, which have
// no faction or tier in our data), name along the bottom edge.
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
  private readonly artifactImages = inject(ArtifactImageService);

  readonly hero = input.required<DraftHero>();
  /** Smaller variant for the roster strip. */
  readonly compact = input(false);
  /** Equipped artifact, shown bottom-left like the in-game card. */
  readonly artifact = input<string>();

  readonly artifactIcon = computed(() => {
    const artifact = this.artifact();

    return artifact ? this.artifactImages.getImageUrl(artifact) : undefined;
  });

  readonly fallback = createImageFallback();

  constructor() {
    effect(() => {
      this.hero();
      this.fallback.reset();
    });
  }
}

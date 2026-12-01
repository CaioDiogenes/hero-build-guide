import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import { DraftHero } from '../../../core/models/draft-hero.model';
import { ArtifactImageService } from '../../../core/services/artifact-image.service';
import { HeroService } from '../../../core/services/hero.service';
import { Modal } from '../../../shared/components/modal/modal';

// Dialog for equipping an artifact on a drafted hero: the hero's recommended artifacts
// (from the guide, Hero.artifacts — none for A-heroes) first, then every other artifact
// any hero uses.
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-artifact-picker',
  imports: [Modal, NgTemplateOutlet],
  templateUrl: './artifact-picker.html',
  styleUrl: './artifact-picker.scss',
})
export class ArtifactPicker {
  private readonly artifactImages = inject(ArtifactImageService);

  readonly hero = input.required<DraftHero>();
  readonly current = input<string | undefined>();

  /** The chosen artifact, or null to unequip. */
  readonly chosen = output<string | null>();
  readonly closed = output<void>();

  private readonly allArtifacts = toSignal(
    inject(HeroService).getDistinctValues((hero) => hero.artifacts),
    { initialValue: [] as string[] },
  );

  readonly recommended = computed(() => this.hero().artifacts);

  readonly others = computed(() => {
    const recommended = new Set(this.recommended());

    return this.allArtifacts().filter((name) => !recommended.has(name));
  });

  iconFor(name: string): string | undefined {
    return this.artifactImages.getImageUrl(name);
  }
}

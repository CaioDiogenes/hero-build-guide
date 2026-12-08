import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { DraftHero } from '../../../core/models/draft-hero.model';
import { ItemImageService } from '../../../core/services/item-image.service';
import { injectItemNames } from '../../../core/utils/item-names';
import { Modal } from '../../../shared/components/modal/modal';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-artifact-picker',
  imports: [Modal, NgTemplateOutlet],
  templateUrl: './artifact-picker.html',
  styleUrl: './artifact-picker.scss',
})
export class ArtifactPicker {
  private readonly itemImages = inject(ItemImageService);

  readonly hero = input.required<DraftHero>();
  readonly current = input<string | undefined>();

  readonly chosen = output<string | null>();
  readonly closed = output<void>();

  private readonly allArtifacts = injectItemNames('artifacts');

  readonly recommended = computed(() => this.hero().artifacts);

  readonly others = computed(() => {
    const recommended = new Set(this.recommended());

    return this.allArtifacts().filter((name) => !recommended.has(name));
  });

  iconFor(name: string): string | undefined {
    return this.itemImages.getImageUrl('artifacts', name);
  }
}

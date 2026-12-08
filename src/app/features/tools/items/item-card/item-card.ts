import { ChangeDetectionStrategy, Component, effect, input } from '@angular/core';

import { createImageFallback } from '../../../../core/utils/image-fallback';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-item-card',
  templateUrl: './item-card.html',
  styleUrl: './item-card.scss',
})
export class ItemCard {
  readonly name = input.required<string>();
  readonly image = input<string>();
  readonly heroCount = input(0);

  readonly fallback = createImageFallback();

  constructor() {
    effect(() => {
      this.image();
      this.fallback.reset();
    });
  }
}

import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { createImageFallback } from '../../../core/utils/image-fallback';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-portrait',
  templateUrl: './portrait.html',
  styleUrl: './portrait.scss',
})
export class Portrait {
  readonly src = input<string>();
  readonly name = input.required<string>();
  readonly alt = input<string>();
  readonly loading = input<'lazy' | 'eager'>('lazy');

  readonly fallback = createImageFallback(this.src);
}

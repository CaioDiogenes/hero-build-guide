import { ChangeDetectionStrategy, Component, effect, input, output } from '@angular/core';

import { toIconDataUrl } from '../../../core/utils/icon-file.util';
import { createImageFallback } from '../../../core/utils/image-fallback';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-image-picker',
  templateUrl: './image-picker.html',
  styleUrl: './image-picker.scss',
})
export class ImagePicker {
  readonly image = input<string>();
  readonly label = input('Choose image');

  readonly picked = output<string>();
  readonly failed = output<void>();

  readonly fallback = createImageFallback();

  constructor() {
    effect(() => {
      this.image();
      this.fallback.reset();
    });
  }

  async choose(file: File | undefined): Promise<void> {
    if (!file) {
      return;
    }

    try {
      this.picked.emit(await toIconDataUrl(file));
    } catch {
      this.failed.emit();
    }
  }
}

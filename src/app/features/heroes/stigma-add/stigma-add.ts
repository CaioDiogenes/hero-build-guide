import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';

import { StigmaService } from '../../../core/services/stigma.service';
import { toIconDataUrl } from '../../../core/utils/icon-file.util';
import { toSlug } from '../../../core/utils/slug.util';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-stigma-add',
  templateUrl: './stigma-add.html',
  styleUrl: './stigma-add.scss',
})
export class StigmaAdd {
  private readonly stigmaService = inject(StigmaService);

  readonly knownNames = input<string[]>([]);

  readonly open = signal(false);
  readonly name = signal('');
  readonly image = signal<string | undefined>(undefined);
  readonly saving = signal(false);
  readonly message = signal('');
  readonly failed = signal(false);

  readonly slug = computed(() => toSlug(this.name()));

  async chooseImage(file: File | undefined): Promise<void> {
    if (!file) {
      return;
    }

    try {
      this.image.set(await toIconDataUrl(file));
      this.show('');
    } catch {
      this.show('This image cannot be read. Try a PNG or JPG.', true);
    }
  }

  async save(): Promise<void> {
    const image = this.image();
    const slug = this.slug();

    if (!image || !slug || this.saving()) {
      return;
    }

    const name = this.knownNames().find((known) => toSlug(known) === slug) ?? this.name().trim();

    this.saving.set(true);
    this.show('');

    try {
      await this.stigmaService.saveStigma({ name, image });
      this.close();
      this.show(`${name} saved. You can now pick it in the stigmata fields.`);
    } catch (error) {
      console.error('saveStigma failed:', error);
      this.show('Failed to save the stigma. Please try again.', true);
    } finally {
      this.saving.set(false);
    }
  }

  close(): void {
    this.open.set(false);
    this.name.set('');
    this.image.set(undefined);
    this.show('');
  }

  private show(message: string, failed = false): void {
    this.message.set(message);
    this.failed.set(failed);
  }
}

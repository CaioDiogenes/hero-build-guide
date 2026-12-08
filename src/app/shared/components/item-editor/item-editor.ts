import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

import { ITEM_TYPES } from '../../../core/constants/item-types';
import { ItemType } from '../../../core/models/item.model';
import { ItemService } from '../../../core/services/item.service';
import { toSlug } from '../../../core/utils/slug.util';
import { ImagePicker } from '../image-picker/image-picker';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-item-editor',
  imports: [ImagePicker],
  templateUrl: './item-editor.html',
  styleUrl: './item-editor.scss',
})
export class ItemEditor {
  private readonly itemService = inject(ItemService);

  readonly type = input.required<ItemType>();
  readonly knownNames = input<string[]>([]);
  readonly fixedName = input<string>();
  readonly currentImage = input<string>();

  readonly saved = output<string>();
  readonly cancelled = output<void>();

  readonly typedName = signal('');
  readonly image = signal<string | undefined>(undefined);
  readonly saving = signal(false);
  readonly error = signal('');

  readonly singular = computed(() => ITEM_TYPES[this.type()].singular);
  readonly slug = computed(() => toSlug(this.fixedName() ?? this.typedName()));

  async save(): Promise<void> {
    const image = this.image();
    const slug = this.slug();

    if (!image || !slug || this.saving()) {
      return;
    }

    const name =
      this.fixedName() ??
      this.knownNames().find((known) => toSlug(known) === slug) ??
      this.typedName().trim();

    this.saving.set(true);
    this.error.set('');

    try {
      await this.itemService.saveItem(this.type(), { name, image });
      this.saved.emit(name);
    } catch (error) {
      console.error('saveItem failed:', error);
      this.error.set('Failed to save. Please try again.');
    } finally {
      this.saving.set(false);
    }
  }
}

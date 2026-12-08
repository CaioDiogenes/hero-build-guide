import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

import { ITEM_TYPES } from '../../../core/constants/item-types';
import { ItemType } from '../../../core/models/item.model';
import { ItemEditor } from '../../../shared/components/item-editor/item-editor';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-item-add',
  imports: [ItemEditor],
  templateUrl: './item-add.html',
  styleUrl: './item-add.scss',
})
export class ItemAdd {
  readonly type = input.required<ItemType>();
  readonly knownNames = input<string[]>([]);

  readonly open = signal(false);
  readonly savedName = signal('');
  readonly singular = computed(() => ITEM_TYPES[this.type()].singular);

  start(): void {
    this.savedName.set('');
    this.open.set(true);
  }

  onSaved(name: string): void {
    this.open.set(false);
    this.savedName.set(name);
  }
}

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { EquipmentType } from '../../../core/constants/upgrade-costs';
import { toSlug } from '../../../core/utils/slug.util';

export interface ToolItem {
  id: string;
  name: string;
  type: 'hero' | EquipmentType;
  label: string;
  image?: string;
  crystals?: number;
}

const MAX_SUGGESTIONS = 8;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-item-search',
  templateUrl: './item-search.html',
  styleUrl: './item-search.scss',
})
export class ItemSearch {
  readonly items = input.required<ToolItem[]>();
  readonly chosen = output<ToolItem>();

  private readonly searchInput = viewChild.required<ElementRef<HTMLInputElement>>('searchInput');

  readonly query = signal('');
  readonly open = signal(false);
  readonly activeIndex = signal(-1);

  readonly suggestions = computed(() => {
    const term = toSlug(this.query());

    if (!term) {
      return [];
    }

    return this.items()
      .filter((item) => toSlug(item.name).includes(term))
      .sort(
        (first, second) =>
          Number(!toSlug(first.name).startsWith(term)) -
            Number(!toSlug(second.name).startsWith(term)) || first.name.localeCompare(second.name),
      )
      .slice(0, MAX_SUGGESTIONS);
  });

  readonly showPanel = computed(() => this.open() && this.query().trim().length > 0);

  focus(): void {
    this.searchInput().nativeElement.focus();
  }

  optionId(index: number): string {
    return `item-search-option-${index}`;
  }

  onInput(value: string): void {
    this.query.set(value);
    this.activeIndex.set(-1);
    this.open.set(true);
  }

  onKeydown(event: KeyboardEvent): void {
    const count = this.suggestions().length;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.open.set(true);
        this.activeIndex.set(count ? (this.activeIndex() + 1) % count : -1);
        break;

      case 'ArrowUp':
        event.preventDefault();
        this.activeIndex.set(count ? (Math.max(this.activeIndex(), 0) - 1 + count) % count : -1);
        break;

      case 'Enter': {
        event.preventDefault();
        const item = this.suggestions()[Math.max(this.activeIndex(), 0)];

        if (item) {
          this.choose(item);
        }
        break;
      }

      case 'Escape':
        this.close();
        break;
    }
  }

  choose(item: ToolItem): void {
    this.query.set('');
    this.close();
    this.chosen.emit(item);
  }

  close(): void {
    this.open.set(false);
    this.activeIndex.set(-1);
  }
}

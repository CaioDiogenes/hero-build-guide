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
import { createSuggestionList } from '../../../core/utils/suggestion-list';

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

  readonly list = createSuggestionList(this.suggestions, (active) => {
    const item = active ?? this.suggestions()[0];

    if (item) {
      this.choose(item);
    }
  });

  readonly showPanel = computed(() => this.list.open() && this.query().trim().length > 0);

  focus(): void {
    this.searchInput().nativeElement.focus();
  }

  optionId(index: number): string {
    return `item-search-option-${index}`;
  }

  onInput(value: string): void {
    this.query.set(value);
    this.list.show();
  }

  choose(item: ToolItem): void {
    this.query.set('');
    this.list.close();
    this.chosen.emit(item);
  }
}

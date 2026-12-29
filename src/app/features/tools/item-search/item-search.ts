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

import { createSuggestionList } from '../../../core/utils/suggestion-list';
import { includesText, normalizeText, rankByName } from '../../../core/utils/text-search.util';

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
    const term = this.query();

    if (!normalizeText(term)) {
      return [];
    }

    const matches = this.items().filter((item) => includesText(term, [item.name]));

    return rankByName(matches, term).slice(0, MAX_SUGGESTIONS);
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

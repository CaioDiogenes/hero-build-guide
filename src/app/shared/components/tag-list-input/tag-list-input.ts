import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

import { includesText } from '../../../core/utils/text-search.util';

const MAX_SUGGESTIONS = 8;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tag-list-input',
  templateUrl: './tag-list-input.html',
  styleUrl: './tag-list-input.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TagListInput),
      multi: true,
    },
  ],
})
export class TagListInput implements ControlValueAccessor {
  readonly label = input<string>();
  readonly options = input<string[]>([]);

  readonly values = signal<string[]>([]);
  readonly draft = signal('');
  readonly disabled = signal(false);
  readonly suggesting = signal(false);

  readonly filteredOptions = computed(() => {
    const available = this.options().filter((option) => !this.values().includes(option));

    return available
      .filter((option) => includesText(this.draft(), [option]))
      .slice(0, MAX_SUGGESTIONS);
  });

  readonly showSuggestions = computed(() => this.suggesting() && this.filteredOptions().length > 0);

  private onChange: (value: string[]) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string[] | null): void {
    this.values.set(value ?? []);
  }

  registerOnChange(fn: (value: string[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  onBlur(): void {
    this.suggesting.set(false);
    this.onTouched();
  }

  add(value: string): void {
    const trimmed = value.trim();

    this.suggesting.set(false);
    this.draft.set('');

    if (trimmed && !this.values().includes(trimmed)) {
      this.change([...this.values(), trimmed]);
    }
  }

  remove(index: number): void {
    this.change(this.values().filter((_, valueIndex) => valueIndex !== index));
  }

  private change(values: string[]): void {
    this.values.set(values);
    this.onTouched();
    this.onChange(values);
  }
}

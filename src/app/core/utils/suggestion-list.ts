import { Signal, WritableSignal, signal } from '@angular/core';

export interface SuggestionList {
  readonly open: WritableSignal<boolean>;
  readonly activeIndex: WritableSignal<number>;
  show(): void;
  close(): void;
  onKeydown(event: KeyboardEvent): void;
}

export function createSuggestionList<T>(
  suggestions: Signal<T[]>,
  onEnter: (active: T | undefined) => void,
): SuggestionList {
  const open = signal(false);
  const activeIndex = signal(-1);

  const show = () => {
    activeIndex.set(-1);
    open.set(true);
  };

  const close = () => {
    activeIndex.set(-1);
    open.set(false);
  };

  const onKeydown = (event: KeyboardEvent) => {
    const last = suggestions().length - 1;
    const index = activeIndex();

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        open.set(true);
        activeIndex.set(index < last ? index + 1 : Math.min(0, last));
        break;

      case 'ArrowUp':
        event.preventDefault();
        activeIndex.set(index > 0 ? index - 1 : last);
        break;

      case 'Enter':
        event.preventDefault();
        onEnter(suggestions()[index]);
        break;

      case 'Escape':
        close();
        break;
    }
  };

  return { open, activeIndex, show, close, onKeydown };
}

import { Signal, linkedSignal } from '@angular/core';

export interface ImageFallback {
  readonly failed: Signal<boolean>;
  onError(): void;
}

export function createImageFallback(source: () => string | undefined): ImageFallback {
  const failed = linkedSignal({ source, computation: () => false });

  return { failed, onError: () => failed.set(true) };
}

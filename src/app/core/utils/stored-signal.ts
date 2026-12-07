import { WritableSignal, effect, signal } from '@angular/core';

export function storedSignal<T extends object>(key: string, initial: T): WritableSignal<T> {
  const state = signal<T>({ ...initial, ...read(key) });

  effect(() => {
    const value = JSON.stringify(state());

    try {
      localStorage.setItem(key, value);
    } catch {}
  });

  return state;
}

function read(key: string): object {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '{}') ?? {};
  } catch {
    return {};
  }
}

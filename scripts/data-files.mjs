import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export const ITEM_COLLECTIONS = ['stigmata', 'artifacts', 'collections', 'gems'];

export async function readJsonFile(path) {
  return JSON.parse(await readFile(resolve(path), 'utf8'));
}

export function sortKeys(value) {
  if (Array.isArray(value)) {
    return value.map(sortKeys);
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, sortKeys(value[key])]),
    );
  }

  return value;
}

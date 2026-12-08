import { AWAKENING_LEVELS, EQUIPMENT_MAX_LEVEL } from '../constants/upgrade-costs';

const HASH_PREFIX = '#tools-progress=';
const IMPORTED_KEY = 'hbg-tools-imported';
const MAX_OWNED = 1_000_000_000;

type Fields = Record<string, unknown>;

export function importToolsProgress(): void {
  if (!location.hash.startsWith(HASH_PREFIX)) {
    return;
  }

  const encoded = location.hash.slice(HASH_PREFIX.length);
  history.replaceState(history.state, '', location.pathname + location.search);

  try {
    if (localStorage.getItem(IMPORTED_KEY)) {
      return;
    }

    const { awakening, equipment } = fieldsOf(JSON.parse(decodeURIComponent(encoded)));

    merge('hbg-tools-awakening', fieldsOf(awakening), 'heroes', ['other'], (hero) =>
      isRange(hero, 0, AWAKENING_LEVELS.length - 1) && isWhole(hero['same'], 0, MAX_OWNED)
        ? { from: hero['from'], to: hero['to'], same: hero['same'] }
        : undefined,
    );
    merge('hbg-tools-equipment', fieldsOf(equipment), 'weapons', ['evil', 'divine'], (weapon) =>
      isRange(weapon, 1, EQUIPMENT_MAX_LEVEL)
        ? { from: weapon['from'], to: weapon['to'] }
        : undefined,
    );

    localStorage.setItem(IMPORTED_KEY, '1');
  } catch {}
}

function merge(
  key: string,
  incoming: Fields,
  itemsKey: string,
  amountKeys: string[],
  clean: (item: Fields) => Fields | undefined,
): void {
  const current = fieldsOf(JSON.parse(localStorage.getItem(key) ?? '{}'));
  const items = Object.entries(fieldsOf(incoming[itemsKey]))
    .map(([id, item]) => [id, clean(fieldsOf(item))] as const)
    .filter(([, item]) => item);
  const amounts = amountKeys.map((name) => [
    name,
    current[name] || (isWhole(incoming[name], 0, MAX_OWNED) ? incoming[name] : 0),
  ]);

  localStorage.setItem(
    key,
    JSON.stringify({
      ...Object.fromEntries(amounts),
      [itemsKey]: { ...Object.fromEntries(items), ...fieldsOf(current[itemsKey]) },
    }),
  );
}

function fieldsOf(value: unknown): Fields {
  return value && typeof value === 'object' ? (value as Fields) : {};
}

function isWhole(value: unknown, min: number, max: number): value is number {
  return Number.isInteger(value) && (value as number) >= min && (value as number) <= max;
}

function isRange(item: Fields, min: number, max: number): boolean {
  const from = item['from'];

  return isWhole(from, min, max) && isWhole(item['to'], from + 1, max);
}

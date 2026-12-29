import { readCollection, readDocument } from './firestore-rest.js';

const ITEM_COLLECTIONS = ['stigmata', 'artifacts', 'collections', 'gems'];

export async function readStamp() {
  return (await readDocument('meta/content'))?.updatedAt ?? '';
}

export async function buildSnapshot() {
  const [heroes, lineups, ...items] = await Promise.all(
    ['heroes', 'lineups', ...ITEM_COLLECTIONS].map(readCollection),
  );

  return {
    heroes: heroes.map(({ data }) => data).filter((hero) => !hero.hidden),
    lineups: lineups.map(({ id, data }) => ({ ...data, id })),
    items: Object.fromEntries(
      ITEM_COLLECTIONS.map((type, index) => [type, items[index].map(({ data }) => data)]),
    ),
  };
}

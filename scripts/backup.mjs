import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import * as prettier from 'prettier';
import { readCollection } from '../worker/firestore-rest.js';
import { factions, heroFilePath } from './hero-data.mjs';
import { ITEM_COLLECTIONS, sortKeys } from './data-files.mjs';

const heroFields = JSON.parse(
  await readFile(resolve('src/app/core/constants/hero-fields.json'), 'utf8'),
);

const heroes = (await readCollection('heroes')).map(({ data }) => data);

if (heroes.length === 0) {
  console.error('Firestore returned no heroes. The local files were left unchanged.');
  process.exit(1);
}

const unfiled = heroes.filter((hero) => !factions.includes(hero.faction));

if (unfiled.length > 0) {
  console.error(`Unknown faction: ${unfiled.map((hero) => hero.slug).join(', ')}`);
  process.exit(1);
}

const position = (field) => (heroFields.includes(field) ? heroFields.indexOf(field) : Infinity);
const inFieldOrder = (hero) =>
  Object.fromEntries(
    Object.entries(hero).sort(
      ([first], [second]) => position(first) - position(second) || first.localeCompare(second),
    ),
  );

for (const faction of factions) {
  await save(
    heroFilePath(faction),
    heroes
      .filter((hero) => hero.faction === faction)
      .sort((first, second) => first.name.localeCompare(second.name))
      .map(inFieldOrder),
  );
}

const byId = (first, second) => first.id.localeCompare(second.id);
const documentsOf = async (name) =>
  (await readCollection(name)).map(({ id, data }) => ({ id, ...sortKeys(data) })).sort(byId);

const items = {};

for (const type of ITEM_COLLECTIONS) {
  items[type] = await documentsOf(type);
}

const lineups = await documentsOf('lineups');

await save(resolve('data/items.json'), items);
await save(resolve('data/lineups.json'), lineups);

const itemCount = Object.values(items).flat().length;

console.log(`Backed up ${heroes.length} heroes, ${itemCount} items and ${lineups.length} lineups.`);

async function save(filePath, data) {
  const formatted = await prettier.format(JSON.stringify(data), {
    filepath: filePath,
    ...(await prettier.resolveConfig(filePath)),
  });

  await writeFile(filePath, formatted, 'utf8');
}

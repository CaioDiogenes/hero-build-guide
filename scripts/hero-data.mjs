import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export const heroTaxonomy = JSON.parse(
  await readFile(resolve('src/app/core/constants/hero-taxonomy.json'), 'utf8'),
);

export const factions = heroTaxonomy.factions;

export const heroFilePath = (faction) => resolve(`public/data/heroes/${faction}.json`);

export async function readLocalHeroes() {
  const files = await Promise.all(
    factions.map((faction) => readFile(heroFilePath(faction), 'utf8')),
  );

  return files.flatMap((file) => JSON.parse(file));
}

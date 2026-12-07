import { readLocalHeroes } from './hero-data.mjs';

const heroes = await readLocalHeroes();

for (const hero of heroes.sort((first, second) => first.name.localeCompare(second.name))) {
  console.log(`/heroes/${hero.slug}`);
}

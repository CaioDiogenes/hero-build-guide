import { writeFile } from 'node:fs/promises';
import { getFirestore } from 'firebase-admin/firestore';
import * as prettier from 'prettier';
import { initFirebaseAdmin } from './firebase-admin.mjs';
import { factions, heroFilePath } from './hero-data.mjs';

await initFirebaseAdmin();

const firestore = getFirestore();

const snapshot = await firestore.collection('heroes').get();
const heroes = snapshot.docs.map((doc) => doc.data());

if (heroes.length === 0) {
  console.error('Firestore returned no heroes. The local files were left unchanged.');
  process.exit(1);
}

for (const faction of factions) {
  const factionHeroes = heroes
    .filter((hero) => hero.faction === faction)
    .sort((first, second) => first.name.localeCompare(second.name));

  const filePath = heroFilePath(faction);

  const formatted = await prettier.format(JSON.stringify(factionHeroes), {
    filepath: filePath,
    ...(await prettier.resolveConfig(filePath)),
  });

  await writeFile(filePath, formatted, 'utf8');
}

console.log(`Exported ${heroes.length} heroes from Firestore to public/data/heroes/*.json.`);

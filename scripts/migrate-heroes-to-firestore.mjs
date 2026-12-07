import { getFirestore } from 'firebase-admin/firestore';
import { initFirebaseAdmin } from './firebase-admin.mjs';
import { readLocalHeroes } from './hero-data.mjs';

await initFirebaseAdmin();

const firestore = getFirestore();
const collection = firestore.collection('heroes');
const existing = await collection.limit(1).get();

if (!existing.empty && !process.argv.includes('--overwrite-live-edits')) {
  console.error(
    'Firestore already has heroes, and migrating would overwrite live edits. Use push:heroes instead.',
  );
  process.exit(1);
}

const heroes = await readLocalHeroes();
const batch = firestore.batch();

for (const hero of heroes) {
  batch.set(collection.doc(hero.slug), hero);
}

await batch.commit();

console.log(`Migrated ${heroes.length} heroes to Firestore.`);

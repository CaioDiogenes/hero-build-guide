import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { initFirebaseAdmin } from './firebase-admin.mjs';
import { readLocalHeroes } from './hero-data.mjs';

const args = process.argv.slice(2);
const apply = args.includes('--apply');
const slugs = args.filter((arg) => !arg.startsWith('--'));

if (slugs.length === 0) {
  console.error('Pass one or more hero slugs to push, e.g. `npm run push:heroes -- ariel rex`.');
  process.exit(1);
}

const localHeroes = new Map((await readLocalHeroes()).map((hero) => [hero.slug, hero]));

const unknown = slugs.filter((slug) => !localHeroes.has(slug));

if (unknown.length > 0) {
  console.error(`Not found in public/data/heroes/*.json: ${unknown.join(', ')}`);
  process.exit(1);
}

await initFirebaseAdmin();

const firestore = getFirestore();
const batch = firestore.batch();
let writes = 0;

for (const slug of slugs) {
  const hero = localHeroes.get(slug);
  const docRef = firestore.collection('heroes').doc(slug);
  const snapshot = await docRef.get();
  const live = snapshot.exists ? snapshot.data() : null;

  const changedFields = live
    ? [...new Set([...Object.keys(live), ...Object.keys(hero)])].filter(
        (key) => JSON.stringify(live[key]) !== JSON.stringify(hero[key]),
      )
    : [];

  if (live && changedFields.length === 0) {
    console.log(`= ${slug}: unchanged`);
    continue;
  }

  if (live) {
    console.log(`~ ${slug}: update`);
    for (const key of changedFields) {
      console.log(`    ${key}: ${JSON.stringify(live[key])} -> ${JSON.stringify(hero[key])}`);
    }
  } else {
    console.log(`+ ${slug}: create`);
  }

  batch.set(docRef, hero);
  batch.create(firestore.collection('heroEdits').doc(), {
    heroSlug: slug,
    editorUid: null,
    editorEmail: 'script:push-heroes-to-firestore',
    previousValue: live,
    newValue: hero,
    timestamp: FieldValue.serverTimestamp(),
  });
  writes += 1;
}

if (!apply) {
  console.log(`\nDry run: ${writes} hero(es) would be written. Re-run with --apply to write.`);
} else if (writes > 0) {
  await batch.commit();
  console.log(`\nPushed ${writes} hero(es) to Firestore.`);
} else {
  console.log('\nNothing to push.');
}

// Targeted push: writes only the named heroes from public/data/heroes/*.json to the
// Firestore `heroes` collection. Use this (not migrate-heroes-to-firestore.mjs) to land
// bulk JSON edits — e.g. a new Hero Build Guide revision — without overwriting every
// other hero's live contributor edits.
//
// Dry-run by default: prints, per slug, whether it would be created/updated/unchanged
// and which fields differ from the live doc. Review that output before re-running with
// --apply, since an update replaces the live doc wholesale. Each applied write also
// appends a `heroEdits` audit entry, mirroring HeroService.logEdit in the app.
//
// Usage:
//   GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json npm run push:heroes -- ariel maple
//   GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json npm run push:heroes -- --apply ariel maple

import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { initFirebaseAdmin } from './firebase-admin.mjs';

const args = process.argv.slice(2);
const apply = args.includes('--apply');
const slugs = args.filter((arg) => !arg.startsWith('--'));

if (slugs.length === 0) {
  console.error('Pass one or more hero slugs to push, e.g. `npm run push:heroes -- ariel rex`.');
  process.exit(1);
}

const heroTaxonomy = JSON.parse(
  await readFile(resolve('src/app/core/constants/hero-taxonomy.json'), 'utf8'),
);

const localHeroes = new Map();

for (const faction of heroTaxonomy.factions) {
  const data = JSON.parse(await readFile(resolve(`public/data/heroes/${faction}.json`), 'utf8'));
  for (const hero of data) {
    localHeroes.set(hero.slug, hero);
  }
}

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

import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { ITEM_COLLECTIONS, readJsonFile, sortKeys } from './data-files.mjs';
import { initFirebaseAdmin } from './firebase-admin.mjs';
import { readLocalHeroes } from './hero-data.mjs';

const args = process.argv.slice(2);
const apply = args.includes('--apply');
const all = args.includes('--all');
const names = args.filter((arg) => !arg.startsWith('--'));

if (!all && names.length === 0) {
  console.error(
    'Name what to restore, e.g. `npm run restore -- ariel lineups/2 gems/cats-eye`, or pass --all.',
  );
  process.exit(1);
}

const local = new Map();
const editorEmail = 'script:restore';

for (const hero of await readLocalHeroes()) {
  local.set(`heroes/${hero.slug}`, {
    value: hero,
    audit: ['heroEdits', { heroSlug: hero.slug }],
  });
}

const items = await readJsonFile('data/items.json');

for (const type of ITEM_COLLECTIONS) {
  for (const { id, ...value } of items[type] ?? []) {
    local.set(`${type}/${id}`, { value, audit: ['itemEdits', { itemPath: `${type}/${id}` }] });
  }
}

for (const { id, ...value } of await readJsonFile('data/lineups.json')) {
  local.set(`lineups/${id}`, { value, audit: ['lineupEdits', { lineupId: id }] });
}

const paths = all ? [...local.keys()] : names.map((n) => (n.includes('/') ? n : `heroes/${n}`));
const unknown = paths.filter((path) => !local.has(path));

if (unknown.length > 0) {
  console.error(`Not found in the backup files: ${unknown.join(', ')}`);
  process.exit(1);
}

await initFirebaseAdmin();

const firestore = getFirestore();
const batch = firestore.batch();
const same = (first, second) =>
  JSON.stringify(sortKeys(first)) === JSON.stringify(sortKeys(second));
let writes = 0;

for (const path of paths) {
  const { value, audit } = local.get(path);
  const [auditCollection, target] = audit;
  const docRef = firestore.doc(path);
  const snapshot = await docRef.get();
  const live = snapshot.exists ? snapshot.data() : null;

  const changedFields = live
    ? [...new Set([...Object.keys(live), ...Object.keys(value)])].filter(
        (key) => !same(live[key], value[key]),
      )
    : [];

  if (live && changedFields.length === 0) {
    continue;
  }

  console.log(live ? `~ ${path}: ${changedFields.join(', ')}` : `+ ${path}: create`);

  batch.set(docRef, value);
  batch.create(firestore.collection(auditCollection).doc(), {
    ...target,
    editorUid: null,
    editorEmail,
    previousValue: live,
    newValue: value,
    timestamp: FieldValue.serverTimestamp(),
  });
  writes += 1;
}

if (writes === 0) {
  console.log(`${paths.length} checked: the database already matches the backup.`);
} else if (!apply) {
  console.log(`\nDry run: ${writes} document(s) would be written. Re-run with --apply to write.`);
} else {
  batch.set(firestore.doc('meta/content'), { updatedAt: FieldValue.serverTimestamp() });
  await batch.commit();
  console.log(`\nRestored ${writes} document(s).`);
}

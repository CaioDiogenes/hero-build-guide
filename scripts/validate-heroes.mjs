import { readFile, access, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { factions, heroFilePath, heroTaxonomy } from './hero-data.mjs';

const artifactIcons = JSON.parse(
  await readFile(resolve('src/app/core/constants/artifact-icons.json'), 'utf8'),
);

const validTiers = new Set(heroTaxonomy.tiers);

const validTypes = new Set(heroTaxonomy.types);

const requiredStringFields = ['id', 'slug', 'name', 'faction', 'tier'];

const requiredArrayFields = [
  'types',
  'statFocus',
  'stigmataFourSet',
  'stigmataTwoSet',
  'collections',
  'artifacts',
  'generalTalentsPvp',
  'gems',
  'gemTalents',
];

function toSlug(name) {
  return name
    .toLowerCase()
    .replace(/'/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const errors = [];
const warnings = [];
const allHeroes = [];
const allGemNames = new Set();
const allArtifactNames = new Set();
const allStigmaNames = new Set();
const allCollectionNames = new Set();

function addError(message) {
  errors.push(message);
}

function addWarning(message) {
  warnings.push(message);
}

function validateNonEmptyStrings(hero, field, values) {
  values.forEach((value, index) => {
    if (typeof value !== 'string' || value.trim().length === 0) {
      addError(`${hero.slug}: ${field}[${index}] must be a non-empty string.`);
    }
  });
}

for (const faction of factions) {
  const filePath = heroFilePath(faction);

  let heroes;

  try {
    const file = await readFile(filePath, 'utf8');
    heroes = JSON.parse(file);
  } catch (error) {
    addError(`${faction}: unable to read or parse JSON — ${error.message}`);
    continue;
  }

  if (!Array.isArray(heroes)) {
    addError(`${faction}: root value must be an array.`);
    continue;
  }

  if (heroes.length === 0) {
    addError(`${faction}: no heroes found.`);
  }

  for (const hero of heroes) {
    allHeroes.push(hero);

    for (const field of requiredStringFields) {
      if (typeof hero[field] !== 'string' || hero[field].trim().length === 0) {
        addError(`${faction}: hero has invalid or missing "${field}".`);
      }
    }

    if (hero.faction !== faction) {
      addError(
        `${hero.slug ?? hero.name}: faction is "${hero.faction}", but the hero is stored in ${faction}.json.`,
      );
    }

    if (!validTiers.has(hero.tier)) {
      addError(`${hero.slug}: invalid tier "${hero.tier}".`);
    }

    if (typeof hero.minimumExclusiveEquipment !== 'number' || hero.minimumExclusiveEquipment < 0) {
      addError(`${hero.slug}: minimumExclusiveEquipment must be a non-negative number.`);
    }

    if (
      hero.minimumRelics !== undefined &&
      (typeof hero.minimumRelics !== 'number' || hero.minimumRelics < 0)
    ) {
      addError(`${hero.slug}: minimumRelics must be a non-negative number when present.`);
    }

    for (const field of requiredArrayFields) {
      if (!Array.isArray(hero[field])) {
        addError(`${hero.slug}: "${field}" must be an array.`);
        continue;
      }

      validateNonEmptyStrings(hero, field, hero[field]);
    }

    for (const gem of hero.gems ?? []) {
      allGemNames.add(gem);
    }

    for (const artifact of hero.artifacts ?? []) {
      allArtifactNames.add(artifact);
    }

    for (const collection of hero.collections ?? []) {
      allCollectionNames.add(collection);
    }

    for (const stigma of [...(hero.stigmataFourSet ?? []), ...(hero.stigmataTwoSet ?? [])]) {
      allStigmaNames.add(stigma);
    }

    for (const type of hero.types ?? []) {
      if (!validTypes.has(type)) {
        addError(`${hero.slug}: unsupported hero type "${type}".`);
      }
    }

    if (
      hero.title !== undefined &&
      (typeof hero.title !== 'string' || hero.title.trim().length === 0)
    ) {
      addError(`${hero.slug}: title must be a non-empty string when present.`);
    }

    if (hero.notes !== undefined && !Array.isArray(hero.notes)) {
      addError(`${hero.slug}: notes must be an array when present.`);
    }

    if (Array.isArray(hero.notes)) {
      validateNonEmptyStrings(hero, 'notes', hero.notes);
    }

    if (hero.placement === '-' || hero.placement === '') {
      addWarning(
        `${hero.slug}: placement uses "${hero.placement}". Consider omitting the property instead.`,
      );
    }

    if (hero.slug && !hero.portrait) {
      const portraitPath = resolve(`public/data/assets/heroes/${hero.slug}.webp`);

      try {
        await access(portraitPath);
      } catch {
        addWarning(
          `${hero.slug}: missing portrait file at public/data/assets/heroes/${hero.slug}.webp.`,
        );
      }
    }
  }
}

const duplicateChecks = [
  {
    field: 'id',
    label: 'ID',
  },
  {
    field: 'slug',
    label: 'slug',
  },
];

for (const check of duplicateChecks) {
  const values = new Map();

  for (const hero of allHeroes) {
    const value = hero[check.field];

    if (!value) {
      continue;
    }

    const existing = values.get(value) ?? [];
    existing.push(hero.name);
    values.set(value, existing);
  }

  for (const [value, heroes] of values) {
    if (heroes.length > 1) {
      addError(`Duplicate ${check.label} "${value}" used by: ${heroes.join(', ')}.`);
    }
  }
}

for (const gem of [...allGemNames].sort()) {
  const gemPath = resolve(`public/data/assets/gems/${toSlug(gem)}.webp`);

  try {
    await access(gemPath);
  } catch {
    addWarning(`"${gem}": missing gem icon at public/data/assets/gems/${toSlug(gem)}.webp.`);
  }
}

for (const artifact of [...allArtifactNames].sort()) {
  const filename = artifactIcons[toSlug(artifact)];

  if (!filename) {
    addWarning(
      `"${artifact}": missing artifact icon (no entry for "${toSlug(artifact)}" in artifact-icons.json).`,
    );
    continue;
  }

  const artifactPath = resolve(`public/data/assets/artifacts/${filename}`);

  try {
    await access(artifactPath);
  } catch {
    addWarning(
      `"${artifact}": artifact-icons.json points at missing file public/data/assets/artifacts/${filename}.`,
    );
  }
}

for (const stigma of [...allStigmaNames].sort()) {
  const stigmaPath = resolve(`public/data/assets/stigmas/${toSlug(stigma)}.webp`);

  try {
    await access(stigmaPath);
  } catch {
    addWarning(
      `"${stigma}": missing stigma icon at public/data/assets/stigmas/${toSlug(stigma)}.webp.`,
    );
  }
}

for (const collection of [...allCollectionNames].sort()) {
  const collectionPath = resolve(`public/data/assets/collections/${toSlug(collection)}.webp`);

  try {
    await access(collectionPath);
  } catch {
    addWarning(
      `"${collection}": missing collection icon at public/data/assets/collections/${toSlug(collection)}.webp.`,
    );
  }
}

const savedItems = JSON.parse(await readFile(resolve('data/items.json'), 'utf8'));
const uploaded = new Set(
  Object.entries(savedItems).flatMap(([type, items]) => items.map(({ id }) => `${type}/${id}`)),
);

for (let index = warnings.length - 1; index >= 0; index -= 1) {
  const [, name, kind] = warnings[index].match(/^"(.+)": (?:missing )?(\w+)/) ?? [];
  const type = {
    gem: 'gems',
    artifact: 'artifacts',
    stigma: 'stigmata',
    collection: 'collections',
  };

  if (name && uploaded.has(`${type[kind]}/${toSlug(name)}`)) {
    warnings.splice(index, 1);
  }
}

const PNG_SIGNATURE = '89504e47';

for (const entry of await readdir(resolve('public/data/assets'), {
  recursive: true,
  withFileTypes: true,
})) {
  if (entry.isFile() && entry.name.endsWith('.webp')) {
    const content = await readFile(resolve(entry.parentPath, entry.name));

    if (content.subarray(0, 4).toString('hex') === PNG_SIGNATURE) {
      addWarning(`${entry.name}: is a PNG file named .webp. Convert it to real WebP.`);
    }
  }
}

const countByFaction = Object.fromEntries(
  factions.map((faction) => [faction, allHeroes.filter((hero) => hero.faction === faction).length]),
);

const countByTier = Object.fromEntries(
  [...validTiers].map((tier) => [tier, allHeroes.filter((hero) => hero.tier === tier).length]),
);

console.log('\nHero dataset summary\n');

console.table(countByFaction);
console.table(countByTier);

if (warnings.length > 0) {
  console.log('\nWarnings\n');

  for (const warning of warnings) {
    console.warn(`- ${warning}`);
  }
}

if (errors.length > 0) {
  console.error(`\nValidation failed with ${errors.length} error(s):\n`);

  for (const error of errors) {
    console.error(`- ${error}`);
  }

  process.exitCode = 1;
} else {
  console.log(`\nValidation successful: ${allHeroes.length} heroes checked.\n`);
}

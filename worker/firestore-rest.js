import config from '../src/app/core/constants/firebase-config.json' with { type: 'json' };

const DOCUMENTS = `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/(default)/documents`;

export async function readCollection(name) {
  const documents = [];
  let pageToken = '';

  do {
    const page = await readJson(
      `${DOCUMENTS}/${name}?pageSize=300&pageToken=${encodeURIComponent(pageToken)}`,
    );

    documents.push(...(page.documents ?? []).map(toDocument));
    pageToken = page.nextPageToken ?? '';
  } while (pageToken);

  return documents;
}

export async function readDocument(path) {
  const document = await readJson(`${DOCUMENTS}/${path}`, { missingIsNull: true });

  return document && toDocument(document).data;
}

async function readJson(url, { missingIsNull = false } = {}) {
  const response = await fetch(url);

  if (missingIsNull && response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Firestore answered ${response.status} for ${url}`);
  }

  return response.json();
}

function toDocument({ name, fields }) {
  return { id: name.slice(name.lastIndexOf('/') + 1), data: decodeFields(fields) };
}

function decodeFields(fields = {}) {
  return Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, decode(value)]));
}

function decode(value) {
  if ('mapValue' in value) {
    return decodeFields(value.mapValue.fields);
  }

  if ('arrayValue' in value) {
    return (value.arrayValue.values ?? []).map(decode);
  }

  if ('integerValue' in value) {
    return Number(value.integerValue);
  }

  if ('nullValue' in value) {
    return null;
  }

  return Object.values(value)[0];
}

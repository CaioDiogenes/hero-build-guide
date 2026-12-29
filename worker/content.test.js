import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

import { createContentHandler } from './content.js';

let database;
let requests;

const toValue = (value) => {
  if (Array.isArray(value)) return { arrayValue: { values: value.map(toValue) } };
  if (value === null) return { nullValue: null };
  if (typeof value === 'number') return { integerValue: String(value) };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'object') return { mapValue: { fields: toFields(value) } };
  return { stringValue: value };
};
const toFields = (data) =>
  Object.fromEntries(Object.entries(data).map(([key, value]) => [key, toValue(value)]));

beforeEach(() => {
  requests = [];
  database = {
    stamp: 'one',
    failing: false,
    heroes: [
      { name: 'Anna', minimumRelics: 9, types: ['CC'] },
      { name: 'Ghost', hidden: true },
    ],
    lineups: [{ enemy: [null], ally: [{ hero: 'anna' }] }],
  };

  globalThis.fetch = async (url) => {
    const [, path] = new URL(url).pathname.split('/documents/');
    requests.push(path);

    if (database.failing) return new Response('', { status: 500 });

    if (path === 'meta/content') {
      return Response.json({
        name: 'x/meta/content',
        fields: { updatedAt: { timestampValue: database.stamp } },
      });
    }

    const documents = (database[path] ?? []).map((data, index) => ({
      name: `x/${path}/${index + 1}`,
      fields: toFields(data),
    }));

    return Response.json({ documents });
  };
});

const createStore = () => {
  let entry = { value: null, metadata: null };

  return {
    writes: 0,
    async getWithMetadata() {
      return entry;
    },
    async put(_, value, { metadata }) {
      this.writes += 1;
      entry = { value, metadata };
    },
  };
};

const request = (headers) => new Request('https://example.test/api/data', { headers });

test('builds a copy without hidden heroes', async () => {
  const response = await createContentHandler(() => 0)(request(), createStore());
  const content = await response.json();

  assert.deepEqual(content.heroes, [{ name: 'Anna', minimumRelics: 9, types: ['CC'] }]);
  assert.deepEqual(content.lineups, [{ enemy: [null], ally: [{ hero: 'anna' }], id: '1' }]);
  assert.deepEqual(content.items.gems, []);
});

test('rebuilds only after a change, checking once a minute', async () => {
  let time = 0;
  const serve = createContentHandler(() => time);
  const store = createStore();
  await serve(request(), store);

  requests = [];
  time = 30_000;
  await serve(request(), store);
  assert.deepEqual(requests, []);

  time = 90_000;
  await serve(request(), store);
  assert.deepEqual(requests, ['meta/content']);
  assert.equal(store.writes, 1);

  database.stamp = 'two';
  time = 180_000;
  await serve(request(), store);
  assert.equal(store.writes, 2);
});

test('keeps serving the last copy when the database fails', async () => {
  let time = 0;
  const serve = createContentHandler(() => time);
  const store = createStore();
  await serve(request(), store);

  database.failing = true;
  time = 90_000;
  const response = await serve(request(), store);

  assert.equal(response.status, 200);
  assert.equal((await response.json()).heroes.length, 1);
});

test('answers 503 without a copy and 304 when unchanged', async () => {
  database.failing = true;
  const serve = createContentHandler(() => 0);
  const store = createStore();
  assert.equal((await serve(request(), store)).status, 503);

  database.failing = false;
  const etag = (await serve(request(), store)).headers.get('ETag');
  assert.equal((await serve(request({ 'If-None-Match': `W/${etag}` }), store)).status, 304);
});

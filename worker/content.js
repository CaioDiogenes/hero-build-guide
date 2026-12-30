import { buildSnapshot, readStamp } from './snapshot.js';

const KEY = 'content';
const CHECK_INTERVAL_MS = 60_000;
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

export function createContentHandler(now = Date.now) {
  let checkedAt = -Infinity;

  return async function serveContent(request, store) {
    let stored = await store.getWithMetadata(KEY);

    if (!stored.value || now() - checkedAt >= CHECK_INTERVAL_MS) {
      checkedAt = now();

      try {
        stored = await refresh(store, stored, now());
      } catch (error) {
        console.error('Refreshing the content copy failed:', error);

        if (!stored.value) {
          return new Response('Unavailable', {
            status: 503,
            headers: { 'Cache-Control': 'no-store' },
          });
        }
      }
    }

    const etag = `"${stored.metadata.builtAt}"`;
    const headers = {
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      ETag: etag,
    };

    if (request.headers.get('If-None-Match')?.replace('W/', '') === etag) {
      return new Response(null, { status: 304, headers });
    }

    return new Response(stored.value, {
      headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' },
    });
  };
}

async function refresh(store, stored, time) {
  const stamp = await readStamp();
  const { value, metadata } = stored;

  if (value && metadata.stamp === stamp && time - metadata.builtAt < MAX_AGE_MS) {
    return stored;
  }

  const fresh = {
    value: JSON.stringify(await buildSnapshot()),
    metadata: { stamp, builtAt: time },
  };

  try {
    await store.put(KEY, fresh.value, { metadata: fresh.metadata });
  } catch (error) {
    console.error('Saving the content copy failed:', error);
  }

  return fresh;
}

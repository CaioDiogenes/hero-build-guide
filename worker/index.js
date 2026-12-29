import { createContentHandler } from './content.js';

const FILE_PATH = /\.[a-z0-9]+$/i;

const serveContent = createContentHandler();

export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname === '/api/data' && env.DATA) {
      return serveContent(request, env.DATA);
    }

    return pathname.startsWith('/api/') || FILE_PATH.test(pathname)
      ? new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } })
      : env.ASSETS.fetch(request);
  },
};

const FILE_PATH = /\.[a-z0-9]+$/i;

export default {
  fetch(request, env) {
    return FILE_PATH.test(new URL(request.url).pathname)
      ? new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } })
      : env.ASSETS.fetch(request);
  },
};

// GET /img/productos/xxxx.webp — sirve las fotos guardadas en R2
export async function onRequestGet({ params, env, request }) {
  const key = (params.path || []).join('/');
  if (!/^productos\/[A-Za-z0-9._-]+$/.test(key) || !env.IMAGES) return new Response('No encontrado', { status: 404 });
  const obj = await env.IMAGES.get(key, { onlyIf: request.headers });
  if (!obj) return new Response('No encontrado', { status: 404 });
  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set('etag', obj.httpEtag);
  headers.set('cache-control', 'public, max-age=31536000, immutable');
  headers.set('x-content-type-options', 'nosniff');
  return new Response('body' in obj ? obj.body : null, { status: 'body' in obj ? 200 : 304, headers });
}

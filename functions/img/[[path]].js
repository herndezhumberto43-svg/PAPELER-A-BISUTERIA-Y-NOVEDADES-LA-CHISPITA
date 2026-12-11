// GET /img/productos/xxxx.webp — sirve las fotos guardadas en R2
const TIPOS = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

export async function onRequestGet({ params, env, request }) {
  const key = (params.path || []).join('/');
  const m = /^productos\/[A-Za-z0-9_-]+\.(jpg|png|webp)$/.exec(key);
  if (!m || !env.IMAGES) return new Response('No encontrado', { status: 404 });
  const obj = await env.IMAGES.get(key, { onlyIf: request.headers });
  if (!obj) return new Response('No encontrado', { status: 404 });
  const headers = new Headers({
    'content-type': TIPOS[m[1]],                       // nunca se confía en el tipo guardado
    'cache-control': 'public, max-age=31536000, immutable',
    'content-security-policy': "default-src 'none'; sandbox",
    'content-disposition': 'inline',
    etag: obj.httpEtag,
  });
  return new Response('body' in obj ? obj.body : null, { status: 'body' in obj ? 200 : 304, headers });
}

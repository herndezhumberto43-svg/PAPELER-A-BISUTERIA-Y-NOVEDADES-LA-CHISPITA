// Capa de seguridad que se aplica a TODAS las peticiones (sitio, API e imágenes).
const METODOS = new Set(['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE']);
const MAX_CUERPO = 2.5 * 1024 * 1024;

const CABECERAS = {
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'cross-origin-opener-policy': 'same-origin',
  'cross-origin-resource-policy': 'same-origin',
  'permissions-policy': 'camera=(self), geolocation=(), microphone=(), payment=(), usb=()',
};

const rechazo = (msg, status) => new Response(JSON.stringify({ error: msg }), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...CABECERAS },
});

export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (!METODOS.has(request.method)) return rechazo('Método no permitido', 405);

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    // Solo se aceptan cambios enviados desde esta misma página (anti-CSRF).
    const origen = request.headers.get('origin');
    const sitio = request.headers.get('sec-fetch-site');
    if ((origen && origen !== url.origin) || (!origen && sitio && sitio !== 'same-origin')) return rechazo('Origen no permitido', 403);
    if (!origen && !sitio) return rechazo('Origen no permitido', 403);
    const largo = Number(request.headers.get('content-length') || 0);
    if (largo > MAX_CUERPO) return rechazo('Petición demasiado grande', 413);
  }

  let res;
  try {
    res = await next();
  } catch (e) {
    console.error('Error en', request.method, url.pathname, e?.stack || e); // solo en los registros de Cloudflare
    // Nunca se muestran detalles internos al visitante.
    return rechazo('Error interno', 500);
  }
  res = new Response(res.body, res);
  for (const [k, v] of Object.entries(CABECERAS)) res.headers.set(k, v);
  if (url.pathname.startsWith('/api/')) {
    res.headers.set('content-security-policy', "default-src 'none'; frame-ancestors 'none'");
    res.headers.set('x-robots-tag', 'noindex');
    if (!res.headers.has('cache-control')) res.headers.set('cache-control', 'no-store');
  }
  return res;
}

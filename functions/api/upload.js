import { json, error, soloAdmin } from '../../src/lib.js';

const TIPOS = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };
const MAX = 2 * 1024 * 1024;

// POST /api/upload  (cuerpo = imagen ya comprimida en el navegador) — solo administrador
export const onRequestPost = soloAdmin(async ({ request, env }) => {
  if (!env.IMAGES) return error('Falta configurar el bucket R2 (IMAGES).', 500);
  const tipo = (request.headers.get('content-type') || '').split(';')[0];
  const ext = TIPOS[tipo];
  if (!ext) return error('Formato de imagen no permitido.');
  const datos = await request.arrayBuffer();
  if (!datos.byteLength || datos.byteLength > MAX) return error('La imagen debe pesar menos de 2 MB.');
  const key = `productos/${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  await env.IMAGES.put(key, datos, { httpMetadata: { contentType: tipo, cacheControl: 'public, max-age=31536000, immutable' } });
  return json({ key });
});

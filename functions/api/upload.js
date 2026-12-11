import { json, error, soloAdmin, auditar } from '../../src/lib.js';

const MAX = 2 * 1024 * 1024;

// Se revisa el contenido real del archivo (no solo lo que dice el navegador).
function tipoReal(b) {
  if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return ['image/jpeg', 'jpg'];
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return ['image/png', 'png'];
  if (String.fromCharCode(...b.slice(0, 4)) === 'RIFF' && String.fromCharCode(...b.slice(8, 12)) === 'WEBP') return ['image/webp', 'webp'];
  return null;
}

// POST /api/upload  (cuerpo = imagen ya comprimida en el navegador) — solo administrador
export const onRequestPost = soloAdmin(async ({ request, env }) => {
  if (!env.IMAGES) return error('Falta configurar el bucket R2 (IMAGES).', 500);
  const datos = new Uint8Array(await request.arrayBuffer());
  if (!datos.byteLength || datos.byteLength > MAX) return error('La imagen debe pesar menos de 2 MB.');
  const tipo = tipoReal(datos);
  if (!tipo) return error('El archivo no es una imagen JPG, PNG o WebP válida.');
  const key = `productos/${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}.${tipo[1]}`;
  await env.IMAGES.put(key, datos, { httpMetadata: { contentType: tipo[0], cacheControl: 'public, max-age=31536000, immutable' } });
  await auditar(env, request, 'foto_subida', key);
  return json({ key });
});

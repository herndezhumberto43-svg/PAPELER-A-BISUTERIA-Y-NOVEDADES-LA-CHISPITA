import { json, error, limpiarCodigo, leerPromo, conPrecio, soloAdmin, leerJSON, auditar } from '../../../src/lib.js';

const buscar = (env, codigo) => env.DB.prepare('SELECT * FROM products WHERE codigo = ?').bind(limpiarCodigo(codigo)).first();

// GET /api/products/PAP-001
export async function onRequestGet({ params, env }) {
  const p = await buscar(env, params.codigo);
  if (!p) return error('No existe', 404);
  return json({ producto: conPrecio(p, await leerPromo(env)) });
}

// PATCH /api/products/PAP-001  { disponible: true|false }  — solo administrador
export const onRequestPatch = soloAdmin(async ({ params, request, env }) => {
  const body = (await leerJSON(request, 256)) || {};
  if (typeof body.disponible !== 'boolean') return error('Falta "disponible"');
  const r = await env.DB.prepare("UPDATE products SET disponible = ?, actualizado = datetime('now') WHERE codigo = ?")
    .bind(body.disponible ? 1 : 0, limpiarCodigo(params.codigo)).run();
  if (!r.meta.changes) return error('No existe', 404);
  await auditar(env, request, body.disponible ? 'marcado_disponible' : 'marcado_agotado', limpiarCodigo(params.codigo));
  return json({ ok: true });
});

// DELETE /api/products/PAP-001  — solo administrador
export const onRequestDelete = soloAdmin(async ({ params, request, env }) => {
  const p = await buscar(env, params.codigo);
  if (!p) return error('No existe', 404);
  await env.DB.prepare('DELETE FROM products WHERE codigo = ?').bind(p.codigo).run();
  await auditar(env, request, 'producto_eliminado', `${p.codigo} ${p.nombre}`);
  if (p.imagen && env.IMAGES) await env.IMAGES.delete(p.imagen);
  return json({ ok: true });
});

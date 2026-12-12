import { json, error, limpiarCodigo, leerPromo, conPrecio, soloAdmin, leerJSON, auditar } from '../../../src/lib.js';

const buscar = (env, codigo) => env.DB.prepare('SELECT * FROM products WHERE codigo = ?').bind(limpiarCodigo(codigo)).first();

// GET /api/products/PAP-001
export async function onRequestGet({ params, env }) {
  const p = await buscar(env, params.codigo);
  if (!p) return error('No existe', 404);
  return json({ producto: conPrecio(p, await leerPromo(env)) });
}

// PATCH /api/products/PAP-001  { disponible: true|false }  o  { imagen: "productos/xxx.webp" | null } — solo administrador
export const onRequestPatch = soloAdmin(async ({ params, request, env }) => {
  const body = (await leerJSON(request, 512)) || {};
  const codigo = limpiarCodigo(params.codigo);
  if (typeof body.disponible === 'boolean') {
    const r = await env.DB.prepare("UPDATE products SET disponible = ?, actualizado = datetime('now') WHERE codigo = ?")
      .bind(body.disponible ? 1 : 0, codigo).run();
    if (!r.meta.changes) return error('No existe', 404);
    await auditar(env, request, body.disponible ? 'marcado_disponible' : 'marcado_agotado', codigo);
    return json({ ok: true });
  }
  if ('imagen' in body) {
    const imagen = body.imagen ? String(body.imagen).replace(/^\/img\//, '') : null;
    if (imagen && !/^productos\/[A-Za-z0-9._-]+$/.test(imagen)) return error('Imagen inválida');
    const previo = await buscar(env, codigo);
    if (!previo) return error('No existe', 404);
    await env.DB.prepare("UPDATE products SET imagen = ?, actualizado = datetime('now') WHERE codigo = ?").bind(imagen, previo.codigo).run();
    if (previo.imagen && previo.imagen !== imagen && env.IMAGES) await env.IMAGES.delete(previo.imagen);
    await auditar(env, request, 'foto_cambiada', previo.codigo);
    return json({ ok: true, producto: conPrecio({ ...previo, imagen }, await leerPromo(env)) });
  }
  return error('Nada que cambiar');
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

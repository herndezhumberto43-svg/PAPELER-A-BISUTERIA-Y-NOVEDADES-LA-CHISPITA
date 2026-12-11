import { json, error, leerPromo, soloAdmin, leerJSON, textoLimpio, auditar, CATEGORIAS } from '../../src/lib.js';

export async function onRequestGet({ env }) {
  return json({ promo: await leerPromo(env) });
}

// PUT /api/promo — activa/edita la oferta destacada general. Solo administrador.
export const onRequestPut = soloAdmin(async ({ request, env }) => {
  const b = await leerJSON(request, 2048);
  if (!b) return error('JSON inválido');
  const promo = {
    activa: !!b.activa,
    titulo: textoLimpio(b.titulo, 60),
    mensaje: textoLimpio(b.mensaje, 160),
    porcentaje: Math.min(90, Math.max(0, Math.round(Number(b.porcentaje) || 0))),
    categoria: CATEGORIAS.includes(b.categoria) ? b.categoria : 'todas',
  };
  if (promo.activa && !promo.titulo) return error('Escribe un título para la oferta.');
  await env.DB.prepare("INSERT INTO settings (clave, valor) VALUES ('promo', ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor")
    .bind(JSON.stringify(promo)).run();
  await auditar(env, request, 'oferta_actualizada', `${promo.activa ? 'activa' : 'inactiva'} ${promo.porcentaje}% ${promo.titulo}`);
  return json({ ok: true, promo });
});

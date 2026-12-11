import { json, error, leerPromo, soloAdmin, CATEGORIAS } from '../../src/lib.js';

export async function onRequestGet({ env }) {
  return json({ promo: await leerPromo(env) });
}

// PUT /api/promo — activa/edita la oferta destacada general. Solo administrador.
export const onRequestPut = soloAdmin(async ({ request, env }) => {
  const b = await request.json().catch(() => null);
  if (!b) return error('JSON inválido');
  const promo = {
    activa: !!b.activa,
    titulo: String(b.titulo || '').trim().slice(0, 60),
    mensaje: String(b.mensaje || '').trim().slice(0, 160),
    porcentaje: Math.min(90, Math.max(0, Math.round(Number(b.porcentaje) || 0))),
    categoria: CATEGORIAS.includes(b.categoria) ? b.categoria : 'todas',
  };
  if (promo.activa && !promo.titulo) return error('Escribe un título para la oferta.');
  await env.DB.prepare("INSERT INTO settings (clave, valor) VALUES ('promo', ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor")
    .bind(JSON.stringify(promo)).run();
  return json({ ok: true, promo });
});

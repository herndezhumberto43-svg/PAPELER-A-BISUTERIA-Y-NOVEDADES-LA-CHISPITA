import { json, leerPromo, conPrecio, sqlOferta } from '../../src/lib.js';

// GET /api/featured — artículos para el escaparate giratorio (destacados + ofertas disponibles)
export async function onRequestGet({ env }) {
  const promo = await leerPromo(env);
  const binds = [];
  const oferta = sqlOferta(promo, binds);
  const { results } = await env.DB.prepare(
    `SELECT * FROM products WHERE disponible = 1 AND (destacado = 1 OR ${oferta})
     ORDER BY destacado DESC, actualizado DESC LIMIT 24`
  ).bind(...binds).all();
  const ofertas = (await env.DB.prepare(`SELECT COUNT(*) AS n FROM products WHERE disponible = 1 AND ${oferta}`).bind(...binds).first()).n;
  return json({ items: results.map((p) => conPrecio(p, promo)), promo, ofertas });
}

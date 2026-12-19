import { json, error, leerJSON, limpiarCodigo, ipCliente, asegurarPopularidad } from '../../src/lib.js';

const MAX_POR_DIA = 40; // productos distintos por visitante al día

// POST /api/interes  { codigo }  — un cliente agregó este producto al carrito.
// Alimenta "Los clientes también vieron". Es anónimo: de la IP solo se guarda un resumen
// (hash) que cambia cada día. Cada visitante cuenta como máximo una vez por producto al día,
// así nadie puede inflar un producto a propósito.
export async function onRequestPost({ request, env }) {
  const body = await leerJSON(request, 512);
  const codigo = limpiarCodigo(body?.codigo);
  if (!/^[A-Z0-9][A-Z0-9._-]{0,39}$/.test(codigo)) return error('Código inválido');
  await asegurarPopularidad(env);

  const dia = new Date().toISOString().slice(0, 10);
  const datos = new TextEncoder().encode(`${ipCliente(request)}|${dia}|${env.SESSION_SECRET || ''}`);
  const visitante = [...new Uint8Array(await crypto.subtle.digest('SHA-256', datos))].slice(0, 12)
    .map((b) => b.toString(16).padStart(2, '0')).join('');

  const hoy = await env.DB.prepare('SELECT COUNT(*) AS n FROM pop_visitas WHERE visitante = ?').bind(visitante).first();
  if (hoy.n >= MAX_POR_DIA) return json({ ok: true }); // se ignora en silencio

  // Solo la primera vez de hoy para este visitante y producto, y solo si el producto existe y está disponible.
  const nuevo = await env.DB.prepare(`INSERT INTO pop_visitas (visitante, codigo, dia)
      SELECT ?, codigo, ? FROM products WHERE codigo = ? AND disponible = 1
      ON CONFLICT(visitante, codigo) DO NOTHING`).bind(visitante, dia, codigo).run();
  if (nuevo.meta.changes) {
    await env.DB.prepare(`INSERT INTO popularidad (codigo, veces, ultimo) VALUES (?, 1, ?)
        ON CONFLICT(codigo) DO UPDATE SET veces = veces + 1, ultimo = excluded.ultimo`).bind(codigo, dia).run();
  }
  // De vez en cuando se borran los registros de días pasados (el hash cambia cada día).
  if (Math.random() < 0.02) await env.DB.prepare('DELETE FROM pop_visitas WHERE dia < ?').bind(dia).run();
  return json({ ok: true });
}

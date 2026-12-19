import { soloAdmin, leerPromo, conPrecio, auditar } from '../../../src/lib.js';

// GET /api/admin/export -> archivo CSV con TODOS los productos (abre en Excel, Numbers o Google Sheets).
const NOMBRES = { papeleria: 'Papelería', bisuteria: 'Bisutería', novedades: 'Novedades', jugueteria: 'Juguetería' };
const DESC = { ninguno: '', porcentaje: 'Porcentaje', monto: 'Monto' };

// Entre comillas siempre; un texto que empiece con = + - @ se antepone con ' para que Excel no lo tome como fórmula.
const celda = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
};
const num = (n) => (Math.round((Number(n) || 0) * 100) / 100).toString();

export const onRequestGet = soloAdmin(async ({ request, env }) => {
  const promo = await leerPromo(env);
  const { results } = await env.DB.prepare(
    `SELECT codigo, nombre, categoria, precio, descuento_tipo, descuento_valor, destacado, disponible,
            imagen, busqueda, creado, actualizado
       FROM products ORDER BY categoria, codigo`
  ).all();

  const origen = new URL(request.url).origin;
  const filas = [[
    'Código', 'Nombre', 'Categoría', 'Precio', 'Precio con descuento', 'Tipo de descuento', 'Descuento',
    'Disponible', 'Destacado', 'Palabras para búsqueda', 'Foto', 'Creado', 'Actualizado',
  ].map(celda).join(',')];

  for (const r of results) {
    const p = conPrecio(r, promo);
    filas.push([
      celda(p.codigo), celda(p.nombre), celda(NOMBRES[p.categoria] || p.categoria),
      num(p.precio), num(p.precio_final), celda(DESC[p.descuento_tipo] ?? ''),
      p.descuento_tipo === 'ninguno' ? '' : num(p.descuento_valor),
      celda(p.disponible ? 'Sí' : 'Agotado'), celda(p.destacado ? 'Sí' : 'No'),
      celda(p.palabras), celda(p.imagen ? origen + p.imagen : ''),
      celda(r.creado), celda(r.actualizado),
    ].join(','));
  }

  const dia = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Merida' });  // AAAA-MM-DD
  await auditar(env, request, 'exportar', `${results.length} productos`);
  // BOM al inicio para que Excel lea bien los acentos y la ñ.
  return new Response('\uFEFF' + filas.join('\r\n') + '\r\n', {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="productos-la-chispita-${dia}.csv"`,
      'cache-control': 'no-store',
    },
  });
});

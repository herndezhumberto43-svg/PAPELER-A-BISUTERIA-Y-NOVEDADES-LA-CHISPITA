import { palabrasDe, expandir } from '../../../src/sinonimos.js';
import { json, error, normalizar, limpiarCodigo, leerPromo, conPrecio, sqlOferta, soloAdmin, validarProducto, leerJSON, auditar, CATEGORIAS, asegurarPopularidad } from '../../../src/lib.js';

// GET /api/products?q=&cat=inicio|populares|todos|papeleria|bisuteria|novedades|jugueteria|ofertas&page=1&limit=24
// GET /api/products?codes=PAP-001,BIS-002   (para refrescar el carrito)
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const promo = await leerPromo(env);

  const codes = (url.searchParams.get('codes') || '').split(',').map(limpiarCodigo).filter(Boolean).slice(0, 100);
  if (codes.length) {
    const { results } = await env.DB.prepare(`SELECT * FROM products WHERE codigo IN (${codes.map(() => '?').join(',')})`)
      .bind(...codes).all();
    return json({ items: results.map((p) => conPrecio(p, promo)) });
  }

  const limit = Math.min(60, Math.max(1, parseInt(url.searchParams.get('limit')) || 24));
  const page = Math.min(1000, Math.max(1, parseInt(url.searchParams.get('page')) || 1));
  const cat = url.searchParams.get('cat') || 'todos';
  const q = normalizar(url.searchParams.get('q')).slice(0, 80);

  // Los clientes también vieron: lo que más agregan al carrito (últimos 60 días, mínimo 2 veces).
  if (cat === 'populares' && !q) {
    await asegurarPopularidad(env);
    const { results } = await env.DB.prepare(`SELECT p.* FROM popularidad v JOIN products p ON p.codigo = v.codigo
        WHERE p.disponible = 1 AND v.veces >= 2 AND v.ultimo >= date('now', '-60 day')
        ORDER BY v.veces DESC, v.ultimo DESC LIMIT ?`).bind(limit).all();
    return json({ items: results.map((p) => conPrecio(p, promo)), total: results.length, page: 1, pages: 1, promo });
  }

  // Inicio: una selección al azar de productos disponibles (cambia en cada visita).
  if (cat === 'inicio' && !q) {
    const { results } = await env.DB.prepare('SELECT * FROM products WHERE disponible = 1 ORDER BY RANDOM() LIMIT ?').bind(limit).all();
    return json({ items: results.map((p) => conPrecio(p, promo)), total: results.length, page: 1, pages: 1, promo });
  }

  const where = [];
  const binds = [];
  if (CATEGORIAS.includes(cat)) { where.push('categoria = ?'); binds.push(cat); }
  if (cat === 'ofertas') where.push(sqlOferta(promo, binds));
  // Búsqueda inteligente: cada palabra cuenta también con sus sinónimos (libreta = cuaderno, labial = gloss…)
  // y las búsquedas generales traen lo relacionado (regalo → bolsas de regalo, tazas, peluches…).
  const palabras = q ? palabrasDe(q) : [];
  const porPalabra = Math.max(1, Math.min(14, Math.floor(60 / (palabras.length || 1))));
  const like = (t) => `%${t.replace(/[\\%_]/g, (m) => '\\' + m)}%`;
  const grupos = palabras.map((w) => expandir(w).slice(0, porPalabra));
  const condicion = (g, b) => { b.push(...g.map(like)); return '(' + g.map(() => "busqueda LIKE ? ESCAPE '\\'").join(' OR ') + ')'; };

  const consultar = async (gs, unir = ' AND ') => {
    const wh = [...where], b = [...binds];
    if (gs.length) wh.push('(' + gs.map((g) => condicion(g, b)).join(unir) + ')');
    const w = wh.length ? `WHERE ${wh.join(' AND ')}` : '';
    const total = (await env.DB.prepare(`SELECT COUNT(*) AS n FROM products ${w}`).bind(...b).first()).n;
    return { w, b, total };
  };
  // Todas las palabras deben coincidir; si así no hay nada, se relaja ("labial rojo" → labiales).
  let r = await consultar(grupos);
  if (!r.total && grupos.length > 1) {
    // Sin resultados con todas: se quedan las palabras que nombran un tipo de producto (las que tienen sinónimos).
    const tipos = grupos.filter((g) => g.length > 1);
    r = await consultar(tipos.length && tipos.length < grupos.length ? tipos : grupos, ' OR ');
  }

  // Primero el código exacto, luego lo que dice literalmente lo buscado, luego los sinónimos.
  const literal = palabras.length ? palabras.map(() => "busqueda LIKE ? ESCAPE '\\'").join(' AND ') : '1 = 0'; // (un número solo sería un índice de columna)
  const { results } = await env.DB.prepare(
    `SELECT * FROM products ${r.w}
     ORDER BY (codigo = ?) DESC, (${literal}) DESC, disponible DESC, nombre COLLATE NOCASE
     LIMIT ? OFFSET ?`
  ).bind(...r.b, limpiarCodigo(url.searchParams.get('q')), ...palabras.map(like), limit, (page - 1) * limit).all();

  return json({ items: results.map((p) => conPrecio(p, promo)), total: r.total, page, pages: Math.ceil(r.total / limit), promo });
}

// POST /api/products  — crea o actualiza (por código). Solo administrador.
export const onRequestPost = soloAdmin(async ({ request, env }) => {
  const body = await leerJSON(request);
  if (!body) return error('Datos inválidos');
  const { p, error: msg } = validarProducto(body);
  if (msg) return error(msg);

  const previo = await env.DB.prepare('SELECT imagen FROM products WHERE codigo = ?').bind(p.codigo).first();
  // Producto nuevo cuyo código ya existe (p. ej. dos personas usaron la misma sugerencia): no se sobrescribe.
  if (body.nuevo === true && previo) return error(`El código ${p.codigo} ya está registrado en otro producto. Usa otro código.`, 409);
  await env.DB.prepare(`INSERT INTO products
      (codigo, nombre, categoria, precio, descuento_tipo, descuento_valor, destacado, disponible, imagen, busqueda)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(codigo) DO UPDATE SET
      nombre=excluded.nombre, categoria=excluded.categoria, precio=excluded.precio,
      descuento_tipo=excluded.descuento_tipo, descuento_valor=excluded.descuento_valor,
      destacado=excluded.destacado, disponible=excluded.disponible, imagen=excluded.imagen,
      busqueda=excluded.busqueda, actualizado=datetime('now')`)
    .bind(p.codigo, p.nombre, p.categoria, p.precio, p.descuento_tipo, p.descuento_valor, p.destacado, p.disponible, p.imagen, p.busqueda)
    .run();

  // Si se reemplazó la foto, borra la anterior de R2.
  if (previo?.imagen && previo.imagen !== p.imagen && env.IMAGES) await env.IMAGES.delete(previo.imagen);

  await auditar(env, request, previo ? 'producto_editado' : 'producto_creado', p.codigo);
  const fila = await env.DB.prepare('SELECT * FROM products WHERE codigo = ?').bind(p.codigo).first();
  return json({ ok: true, nuevo: !previo, producto: conPrecio(fila, await leerPromo(env)) });
});

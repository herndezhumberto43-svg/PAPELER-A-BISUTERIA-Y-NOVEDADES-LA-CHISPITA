import { json, error, normalizar, limpiarCodigo, leerPromo, conPrecio, sqlOferta, soloAdmin, validarProducto, leerJSON, auditar, CATEGORIAS } from '../../../src/lib.js';

// GET /api/products?q=&cat=todos|papeleria|bisuteria|novedades|jugueteria|ofertas&page=1&limit=24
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

  const where = [];
  const binds = [];
  if (CATEGORIAS.includes(cat)) { where.push('categoria = ?'); binds.push(cat); }
  if (cat === 'ofertas') where.push(sqlOferta(promo, binds));
  for (const palabra of q.split(' ').filter(Boolean).slice(0, 6)) {
    where.push("busqueda LIKE ? ESCAPE '\\'");
    binds.push(`%${palabra.replace(/[\\%_]/g, (m) => '\\' + m)}%`);
  }
  const w = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const total = (await env.DB.prepare(`SELECT COUNT(*) AS n FROM products ${w}`).bind(...binds).first()).n;
  const { results } = await env.DB.prepare(
    `SELECT * FROM products ${w}
     ORDER BY (codigo = ?) DESC, disponible DESC, nombre COLLATE NOCASE
     LIMIT ? OFFSET ?`
  ).bind(...binds, limpiarCodigo(url.searchParams.get('q')), limit, (page - 1) * limit).all();

  return json({ items: results.map((p) => conPrecio(p, promo)), total, page, pages: Math.ceil(total / limit), promo });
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

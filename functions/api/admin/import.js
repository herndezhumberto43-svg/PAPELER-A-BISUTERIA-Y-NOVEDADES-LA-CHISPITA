import { json, error, soloAdmin, leerJSON, validarProducto, generadorCodigos, auditar, limpiarCodigo, CATEGORIAS, normalizar } from '../../../src/lib.js';

const MAX_FILAS = 500; // por petición (el navegador manda la lista en bloques)

// POST /api/admin/import  { filas: [{ fila, codigo, nombre, categoria, precio, descuento_tipo, descuento_valor, disponible }] }
// Crea los productos nuevos y actualiza los existentes (conserva su foto y si está destacado).
export const onRequestPost = soloAdmin(async ({ request, env }) => {
  const body = await leerJSON(request, 400 * 1024);
  const filas = Array.isArray(body?.filas) ? body.filas : null;
  if (!filas || !filas.length) return error('No llegaron filas para importar.');
  if (filas.length > MAX_FILAS) return error(`Máximo ${MAX_FILAS} filas por bloque.`);

  const siguiente = await generadorCodigos(env);
  // Para no duplicar si pegan la misma lista dos veces: un renglón sin código cuyo nombre y categoría
  // ya existen actualiza ese producto en lugar de crear otro.
  const clave = (cat, nombre) => `${cat}|${normalizar(nombre).replace(/\s+/g, ' ').trim()}`;
  const porNombre = new Map();
  const { results: todos } = await env.DB.prepare('SELECT codigo, nombre, categoria FROM products').all();
  for (const r of todos) porNombre.set(clave(r.categoria, r.nombre), r.codigo);
  const errores = [];
  const validos = new Map(); // codigo -> producto (si se repite en el archivo, gana la última fila)
  const filaDe = new Map();

  for (const f of filas) {
    const n = Number(f?.fila) || 0;
    if (!f || typeof f !== 'object') { errores.push({ fila: n, error: 'Fila inválida' }); continue; }
    const datos = { ...f, imagen: null, destacado: 0 };
    if (!CATEGORIAS.includes(datos.categoria)) { errores.push({ fila: n, error: 'Categoría no reconocida (papelería, bisutería o novedades)' }); continue; }
    if (!limpiarCodigo(datos.codigo)) {
      const k = clave(datos.categoria, datos.nombre);
      datos.codigo = porNombre.get(k) || siguiente(datos.categoria);
      porNombre.set(k, datos.codigo);
    }
    const { p, error: msg } = validarProducto(datos);
    if (msg) { errores.push({ fila: n, error: msg }); continue; }
    if (validos.has(p.codigo)) errores.push({ fila: filaDe.get(p.codigo), error: `Repetido: es el mismo producto (${p.codigo}) que el renglón ${n}; se guardó ese` });
    validos.set(p.codigo, p);
    filaDe.set(p.codigo, n);
  }

  let creados = 0, actualizados = 0;
  const lista = [...validos.values()];
  if (lista.length) {
    const existentes = new Set();
    for (let i = 0; i < lista.length; i += 90) {
      const parte = lista.slice(i, i + 90).map((p) => p.codigo);
      const { results } = await env.DB.prepare(`SELECT codigo FROM products WHERE codigo IN (${parte.map(() => '?').join(',')})`)
        .bind(...parte).all();
      results.forEach((r) => existentes.add(r.codigo.toUpperCase()));
    }
    const sql = env.DB.prepare(`INSERT INTO products
        (codigo, nombre, categoria, precio, descuento_tipo, descuento_valor, destacado, disponible, imagen, busqueda)
        VALUES (?, ?, ?, ?, ?, ?, 0, ?, NULL, ?)
      ON CONFLICT(codigo) DO UPDATE SET
        nombre=excluded.nombre, categoria=excluded.categoria, precio=excluded.precio,
        descuento_tipo=excluded.descuento_tipo, descuento_valor=excluded.descuento_valor,
        disponible=excluded.disponible, busqueda=excluded.busqueda, actualizado=datetime('now')`);
    await env.DB.batch(lista.map((p) => sql.bind(p.codigo, p.nombre, p.categoria, p.precio, p.descuento_tipo, p.descuento_valor, p.disponible, p.busqueda)));
    lista.forEach((p) => (existentes.has(p.codigo) ? actualizados++ : creados++));
    await auditar(env, request, 'importacion', `${creados} nuevos, ${actualizados} actualizados, ${errores.length} con error`);
  }
  return json({ creados, actualizados, errores, codigos: lista.map((p) => ({ fila: filaDe.get(p.codigo), codigo: p.codigo })) });
});

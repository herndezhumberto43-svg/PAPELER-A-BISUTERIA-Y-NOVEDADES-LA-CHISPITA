// Utilidades compartidas por las Cloudflare Pages Functions.

export const CATEGORIAS = ['papeleria', 'bisuteria', 'novedades'];
const TOKEN_HORAS = 12;
const MAX_INTENTOS = 5;
const BLOQUEO_MS = 15 * 60 * 1000;

export function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra },
  });
}

export const error = (msg, status = 400) => json({ error: msg }, status);

export function normalizar(texto) {
  return String(texto || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/\s+/g, ' ').trim();
}

export const limpiarCodigo = (c) => String(c || '').trim().toUpperCase().slice(0, 40);

// ---------- Promoción general y precios ----------
export async function leerPromo(env) {
  const row = await env.DB.prepare("SELECT valor FROM settings WHERE clave='promo'").first();
  try {
    const p = JSON.parse(row?.valor || '{}');
    return {
      activa: !!p.activa,
      titulo: String(p.titulo || ''),
      mensaje: String(p.mensaje || ''),
      porcentaje: Math.min(90, Math.max(0, Number(p.porcentaje) || 0)),
      categoria: CATEGORIAS.includes(p.categoria) ? p.categoria : 'todas',
    };
  } catch {
    return { activa: false, titulo: '', mensaje: '', porcentaje: 0, categoria: 'todas' };
  }
}

const redondear = (n) => Math.round(n * 100) / 100;

/** Precio final = el mejor descuento entre el del producto y la promoción general. */
export function conPrecio(p, promo) {
  const base = Number(p.precio) || 0;
  let desc = 0;
  if (p.descuento_tipo === 'porcentaje') desc = base * Math.min(100, p.descuento_valor) / 100;
  else if (p.descuento_tipo === 'monto') desc = Math.min(base, p.descuento_valor);
  if (promo?.activa && promo.porcentaje > 0 && (promo.categoria === 'todas' || promo.categoria === p.categoria)) {
    desc = Math.max(desc, base * promo.porcentaje / 100);
  }
  const final = redondear(Math.max(0, base - desc));
  return {
    codigo: p.codigo,
    nombre: p.nombre,
    categoria: p.categoria,
    precio: base,
    precio_final: final,
    descuento_pct: base > 0 ? Math.round((1 - final / base) * 100) : 0,
    descuento_tipo: p.descuento_tipo,
    descuento_valor: p.descuento_valor,
    destacado: !!p.destacado,
    disponible: !!p.disponible,
    imagen: p.imagen ? `/img/${p.imagen}` : null,
    imagen_key: p.imagen || null,
    actualizado: p.actualizado,
  };
}

/** Condición SQL para "está en oferta" (respeta la promoción general). */
export function sqlOferta(promo, binds) {
  let cond = "(descuento_tipo <> 'ninguno' AND descuento_valor > 0)";
  if (promo.activa && promo.porcentaje > 0) {
    if (promo.categoria === 'todas') cond = '1=1';
    else { cond = `(${cond} OR categoria = ?)`; binds.push(promo.categoria); }
  }
  return cond;
}

// ---------- PIN y sesión de administrador ----------
const enc = new TextEncoder();
const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function sha256(texto) {
  return b64url(await crypto.subtle.digest('SHA-256', enc.encode(texto)));
}

async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(msg)));
}

function igual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

/** Devuelve "sal:hash" del PIN vigente (guardado en D1, o el de la variable ADMIN_PIN / 1234). */
async function pinActual(env) {
  const row = await env.DB.prepare("SELECT valor FROM settings WHERE clave='pin_hash'").first();
  if (row?.valor) return row.valor;
  const pin = String(env.ADMIN_PIN || '1234');
  return `env:${await sha256('env:' + pin)}`;
}

export async function verificarPin(env, pin) {
  const [sal, hash] = (await pinActual(env)).split(':');
  return igual(await sha256(`${sal}:${String(pin)}`), hash);
}

export async function guardarPin(env, pin) {
  const sal = b64url(crypto.getRandomValues(new Uint8Array(12)));
  const valor = `${sal}:${await sha256(`${sal}:${pin}`)}`;
  await env.DB.prepare("INSERT INTO settings (clave, valor) VALUES ('pin_hash', ?) ON CONFLICT(clave) DO UPDATE SET valor=excluded.valor")
    .bind(valor).run();
}

// El secreto incluye el hash del PIN: al cambiar el PIN se cierran todas las sesiones.
async function secreto(env) {
  return `${env.SESSION_SECRET || 'cambia-este-secreto-en-cloudflare'}|${await pinActual(env)}`;
}

export async function crearToken(env) {
  const exp = Date.now() + TOKEN_HORAS * 3600 * 1000;
  return `${exp}.${await hmac(await secreto(env), `admin.${exp}`)}`;
}

export async function esAdmin(request, env) {
  const auth = request.headers.get('authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  const [exp, firma] = token.split('.');
  if (!exp || !firma || Number(exp) < Date.now()) return false;
  return igual(firma, await hmac(await secreto(env), `admin.${exp}`));
}

/** Envuelve un handler para exigir sesión de administrador. */
export const soloAdmin = (handler) => async (ctx) => {
  if (!(await esAdmin(ctx.request, ctx.env))) return error('No autorizado', 401);
  return handler(ctx);
};

// ---------- Límite de intentos de PIN ----------
export async function intentosBloqueados(env, ip) {
  const r = await env.DB.prepare('SELECT intentos, ultimo FROM login_attempts WHERE ip = ?').bind(ip).first();
  if (!r) return 0;
  if (Date.now() - r.ultimo > BLOQUEO_MS) return 0;
  return r.intentos >= MAX_INTENTOS ? Math.ceil((BLOQUEO_MS - (Date.now() - r.ultimo)) / 60000) : 0;
}

export async function registrarIntento(env, ip, ok) {
  if (ok) return env.DB.prepare('DELETE FROM login_attempts WHERE ip = ?').bind(ip).run();
  const ahora = Date.now();
  await env.DB.prepare(`INSERT INTO login_attempts (ip, intentos, ultimo) VALUES (?, 1, ?)
    ON CONFLICT(ip) DO UPDATE SET
      intentos = CASE WHEN ? - ultimo > ? THEN 1 ELSE intentos + 1 END,
      ultimo = ?`).bind(ip, ahora, ahora, BLOQUEO_MS, ahora).run();
}

// ---------- Validación de productos ----------
export function validarProducto(b) {
  const p = {
    codigo: limpiarCodigo(b.codigo),
    nombre: String(b.nombre || '').trim().slice(0, 120),
    categoria: String(b.categoria || ''),
    precio: Number(b.precio),
    descuento_tipo: ['ninguno', 'porcentaje', 'monto'].includes(b.descuento_tipo) ? b.descuento_tipo : 'ninguno',
    descuento_valor: Number(b.descuento_valor) || 0,
    destacado: b.destacado ? 1 : 0,
    disponible: b.disponible === false || b.disponible === 0 ? 0 : 1,
    imagen: b.imagen ? String(b.imagen).replace(/^\/img\//, '').slice(0, 120) : null,
  };
  if (!/^[A-Z0-9][A-Z0-9._-]{0,39}$/.test(p.codigo)) return { error: 'Código inválido (usa letras, números, guion o punto).' };
  if (!p.nombre) return { error: 'El nombre es obligatorio.' };
  if (!CATEGORIAS.includes(p.categoria)) return { error: 'Categoría inválida.' };
  if (!Number.isFinite(p.precio) || p.precio < 0 || p.precio > 1e6) return { error: 'Precio inválido.' };
  if (p.descuento_tipo === 'ninguno') p.descuento_valor = 0;
  if (p.descuento_valor < 0) return { error: 'Descuento inválido.' };
  if (p.descuento_tipo === 'porcentaje' && p.descuento_valor > 100) return { error: 'El porcentaje no puede pasar de 100.' };
  if (p.descuento_tipo === 'monto' && p.descuento_valor > p.precio) return { error: 'El descuento no puede ser mayor que el precio.' };
  if (p.imagen && !/^productos\/[A-Za-z0-9._-]+$/.test(p.imagen)) return { error: 'Imagen inválida.' };
  p.busqueda = normalizar(`${p.codigo} ${p.nombre} ${p.categoria}`);
  return { p };
}

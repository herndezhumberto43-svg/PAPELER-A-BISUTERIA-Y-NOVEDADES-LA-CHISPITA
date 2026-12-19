// Utilidades compartidas por las Cloudflare Pages Functions.

export const CATEGORIAS = ['papeleria', 'bisuteria', 'novedades', 'jugueteria'];
const TOKEN_HORAS = 8;
const MAX_INTENTOS = 5;          // fallos de PIN por IP antes de bloquear
const MAX_GLOBAL = 30;           // fallos totales (todas las IP) antes de pausar el acceso
const BLOQUEO_MS = 15 * 60 * 1000;
const PBKDF2_ITER = 100000;      // máximo permitido por Cloudflare Workers
const COOKIE = '__Host-chispita_admin';
const COOKIE_DEV = 'chispita_admin_dev';

export function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra },
  });
}

export const error = (msg, status = 400, extra) => json({ error: msg }, status, extra);

export function normalizar(texto) {
  return String(texto || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/\s+/g, ' ').trim();
}

export const limpiarCodigo = (c) => String(c || '').trim().toUpperCase().slice(0, 40);

/** Quita caracteres de control e invisibles (usados para engañar o romper textos). */
export const textoLimpio = (t, max) => String(t ?? '')
  .replace(/[\u0000-\u001F\u007F-\u009F​-‏‪-‮⁦-⁩﻿]/g, ' ')
  .replace(/\s+/g, ' ').trim().slice(0, max);

export const ipCliente = (request) => request.headers.get('cf-connecting-ip') || 'local';
export const esLocal = (request) => ['localhost', '127.0.0.1'].includes(new URL(request.url).hostname);

/** Lee un cuerpo JSON (objeto) con tope de tamaño. Devuelve null si no es válido. */
export async function leerJSON(request, max = 16 * 1024) {
  if (!(request.headers.get('content-type') || '').toLowerCase().startsWith('application/json')) return null;
  const texto = await request.text();
  if (texto.length > max) return null;
  try {
    const v = JSON.parse(texto);
    return v && typeof v === 'object' && !Array.isArray(v) ? v : null;
  } catch { return null; }
}

// ---------- Promoción general y precios ----------
export async function leerPromo(env) {
  const row = await env.DB.prepare("SELECT valor FROM settings WHERE clave='promo'").first();
  try {
    const p = JSON.parse(row?.valor || '{}');
    return {
      activa: !!p.activa,
      titulo: textoLimpio(p.titulo, 60),
      mensaje: textoLimpio(p.mensaje, 160),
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
    palabras: String(p.busqueda || '').split(SEP_PALABRAS)[1] || '',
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

// ---------- Criptografía ----------
const enc = new TextEncoder();
const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function sha256(texto) {
  return b64url(await crypto.subtle.digest('SHA-256', enc.encode(texto)));
}

async function pbkdf2(pin, sal, iter) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
  return b64url(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(sal), iterations: iter }, key, 256));
}

async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(msg)));
}

/** Comparación en tiempo constante (no revela cuántos caracteres coinciden). */
function igual(a, b) {
  a = String(a); b = String(b);
  let r = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) r |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return r === 0;
}

// ---------- PIN ----------
/** En producción se exige un SESSION_SECRET propio de 24+ caracteres; sin él nadie entra como admin. */
export const secretoValido = (env, request) => String(env.SESSION_SECRET || '').length >= 24 || esLocal(request);

/** Hash del PIN vigente: el guardado en D1 (PBKDF2 con sal) o el de la variable ADMIN_PIN / 1234. */
async function pinActual(env) {
  const row = await env.DB.prepare("SELECT valor FROM settings WHERE clave='pin_hash'").first();
  if (row?.valor) return row.valor;
  return `env$${await sha256('env:' + String(env.ADMIN_PIN || '1234'))}`;
}

export async function verificarPin(env, pin) {
  const [tipo, a, b, c] = (await pinActual(env)).split('$');
  if (tipo === 'pbkdf2') return igual(await pbkdf2(String(pin), b, Number(a)), c);
  if (tipo === 'env') return igual(await sha256('env:' + String(pin)), a);
  return false;
}

export async function guardarPin(env, pin) {
  const sal = b64url(crypto.getRandomValues(new Uint8Array(16)));
  const valor = `pbkdf2$${PBKDF2_ITER}$${sal}$${await pbkdf2(pin, sal, PBKDF2_ITER)}`;
  await env.DB.prepare("INSERT INTO settings (clave, valor) VALUES ('pin_hash', ?) ON CONFLICT(clave) DO UPDATE SET valor=excluded.valor")
    .bind(valor).run();
}

// ---------- Sesión de administrador (cookie HttpOnly) ----------
// HttpOnly: el JavaScript de la página no puede leerla (si alguien lograra inyectar código, no la roba).
// SameSite=Strict + Secure + __Host-: solo viaja por HTTPS y solo desde este mismo sitio (anti-CSRF).
// El secreto incluye el hash del PIN: al cambiar el PIN se cierran todas las sesiones abiertas.
async function secreto(env) {
  return `${env.SESSION_SECRET || 'solo-desarrollo-local'}|${await pinActual(env)}`;
}

function leerCookie(request, nombre) {
  for (const parte of (request.headers.get('cookie') || '').split(';')) {
    const i = parte.indexOf('=');
    if (i > 0 && parte.slice(0, i).trim() === nombre) return parte.slice(i + 1).trim();
  }
  return '';
}

const httpLocal = (request) => esLocal(request) && new URL(request.url).protocol === 'http:';

/** Cabecera Set-Cookie con una sesión nueva, o vacía para cerrar sesión. */
export async function cookieSesion(env, request, cerrar = false) {
  const dev = httpLocal(request);
  const base = `${dev ? COOKIE_DEV : COOKIE}=`;
  const attrs = `; Path=/; HttpOnly; SameSite=Strict${dev ? '' : '; Secure'}`;
  if (cerrar) return `${base}${attrs}; Max-Age=0`;
  const exp = Date.now() + TOKEN_HORAS * 3600 * 1000;
  const token = `${exp}.${await hmac(await secreto(env), `admin.${exp}`)}`;
  return `${base}${token}${attrs}; Max-Age=${TOKEN_HORAS * 3600}`;
}

export async function esAdmin(request, env) {
  if (!secretoValido(env, request)) return false;
  const token = leerCookie(request, COOKIE) || (httpLocal(request) ? leerCookie(request, COOKIE_DEV) : '');
  const [exp, firma] = token.split('.');
  const n = Number(exp);
  if (!firma || !(n > Date.now()) || n > Date.now() + TOKEN_HORAS * 3600 * 1000) return false;
  return igual(firma, await hmac(await secreto(env), `admin.${exp}`));
}

/** Envuelve un handler para exigir sesión de administrador. */
export const soloAdmin = (handler) => async (ctx) => {
  if (!(await esAdmin(ctx.request, ctx.env))) return error('No autorizado', 401);
  return handler(ctx);
};

// ---------- Bitácora de seguridad ----------
export async function auditar(env, request, accion, detalle = '') {
  try {
    await env.DB.prepare('INSERT INTO audit_log (ts, ip, accion, detalle) VALUES (?, ?, ?, ?)')
      .bind(new Date().toISOString(), ipCliente(request), String(accion).slice(0, 40), textoLimpio(detalle, 200)).run();
    if (Math.random() < 0.02) {   // conserva solo los últimos 90 días
      await env.DB.prepare('DELETE FROM audit_log WHERE ts < ?').bind(new Date(Date.now() - 90 * 864e5).toISOString()).run();
    }
  } catch { /* la bitácora nunca debe romper la operación */ }
}

// ---------- Límite de intentos de PIN ----------
/** Minutos de bloqueo restantes (0 = puede intentar). */
export async function intentosBloqueados(env, ip) {
  const desde = Date.now() - BLOQUEO_MS;
  const r = await env.DB.prepare('SELECT intentos, ultimo FROM login_attempts WHERE ip = ?').bind(ip).first();
  if (r && r.ultimo > desde && r.intentos >= MAX_INTENTOS) return Math.max(1, Math.ceil((BLOQUEO_MS - (Date.now() - r.ultimo)) / 60000));
  const g = await env.DB.prepare('SELECT COALESCE(SUM(intentos), 0) AS n FROM login_attempts WHERE ultimo > ?').bind(desde).first();
  return g.n >= MAX_GLOBAL ? 15 : 0;
}

export async function registrarIntento(env, ip, ok) {
  if (ok) return env.DB.prepare('DELETE FROM login_attempts WHERE ip = ?').bind(ip).run();
  const ahora = Date.now();
  await env.DB.prepare(`INSERT INTO login_attempts (ip, intentos, ultimo) VALUES (?, 1, ?)
    ON CONFLICT(ip) DO UPDATE SET
      intentos = CASE WHEN ? - ultimo > ? THEN 1 ELSE intentos + 1 END,
      ultimo = ?`).bind(ip, ahora, ahora, BLOQUEO_MS, ahora).run();
  await env.DB.prepare('DELETE FROM login_attempts WHERE ultimo < ?').bind(ahora - 864e5).run();
}

// ---------- Validación de productos ----------
export const SEP_PALABRAS = ' ¦ ';

export function validarProducto(b) {
  const p = {
    codigo: limpiarCodigo(b.codigo),
    nombre: textoLimpio(b.nombre, 120),
    categoria: String(b.categoria || ''),
    precio: Number(b.precio),
    descuento_tipo: ['ninguno', 'porcentaje', 'monto'].includes(b.descuento_tipo) ? b.descuento_tipo : 'ninguno',
    descuento_valor: Number(b.descuento_valor || 0),
    destacado: b.destacado === true || b.destacado === 1 ? 1 : 0,
    disponible: b.disponible === false || b.disponible === 0 ? 0 : 1,
    imagen: b.imagen ? String(b.imagen).replace(/^\/img\//, '').slice(0, 120) : null,
    palabras: normalizar(textoLimpio(b.palabras, 200).replace(/[¦|]/g, ' ').replace(/\s*,\s*/g, ', ')),
  };
  if (!/^[A-Z0-9][A-Z0-9._-]{0,39}$/.test(p.codigo)) return { error: 'Código inválido (usa letras, números, guion o punto).' };
  if (!p.nombre) return { error: 'El nombre es obligatorio.' };
  if (!CATEGORIAS.includes(p.categoria)) return { error: 'Categoría inválida.' };
  if (!Number.isFinite(p.precio) || p.precio < 0 || p.precio > 1e6) return { error: 'Precio inválido.' };
  p.precio = redondear(p.precio);
  if (p.descuento_tipo === 'ninguno') p.descuento_valor = 0;
  if (!Number.isFinite(p.descuento_valor) || p.descuento_valor < 0) return { error: 'Descuento inválido.' };
  if (p.descuento_tipo === 'porcentaje' && p.descuento_valor > 100) return { error: 'El porcentaje no puede pasar de 100.' };
  if (p.descuento_tipo === 'monto' && p.descuento_valor > p.precio) return { error: 'El descuento no puede ser mayor que el precio.' };
  if (p.imagen && !/^productos\/[A-Za-z0-9._-]+$/.test(p.imagen)) return { error: 'Imagen inválida.' };
  // Las "palabras para búsqueda" (opcionales) se guardan al final, tras un separador.
  p.busqueda = normalizar(`${p.codigo} ${p.nombre} ${p.categoria}`) + (p.palabras ? SEP_PALABRAS + p.palabras : '');
  return { p };
}

// ---------- Códigos sugeridos ----------
export const PREFIJOS = { papeleria: 'PAP', bisuteria: 'BIS', novedades: 'NOV', jugueteria: 'JUG' };

/** Siguiente código libre de una categoría: PAP-021, JUG-007... (toma el número más alto que ya exista). */
export async function siguienteCodigo(env, categoria) {
  const p = PREFIJOS[categoria];
  const { results } = await env.DB.prepare('SELECT codigo FROM products WHERE codigo LIKE ?').bind(p + '-%').all();
  let max = 0;
  for (const { codigo } of results) {
    const m = /^[A-Z]+-(\d{1,6})$/i.exec(codigo);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `${p}-${String(max + 1).padStart(3, '0')}`;
}

// ---------- "Los clientes también vieron" ----------
// Las tablas se crean solas la primera vez (no hace falta ejecutar nada en Cloudflare).
let popularidadLista = false;
export async function asegurarPopularidad(env) {
  if (popularidadLista) return;
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS popularidad (codigo TEXT PRIMARY KEY COLLATE NOCASE, veces INTEGER NOT NULL DEFAULT 0, ultimo TEXT NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS pop_visitas (visitante TEXT NOT NULL, codigo TEXT NOT NULL, dia TEXT NOT NULL, PRIMARY KEY (visitante, codigo))'),
  ]);
  popularidadLista = true;
}

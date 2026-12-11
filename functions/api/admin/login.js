import { json, error, leerJSON, verificarPin, cookieSesion, intentosBloqueados, registrarIntento, secretoValido, auditar, ipCliente } from '../../../src/lib.js';

// POST /api/admin/login  { pin }  -> abre sesión en una cookie HttpOnly
export async function onRequestPost({ request, env }) {
  if (!secretoValido(env, request)) return error('Falta configurar SESSION_SECRET en Cloudflare (24+ caracteres).', 503);
  const ip = ipCliente(request);
  const minutos = await intentosBloqueados(env, ip);
  if (minutos) return error(`Demasiados intentos. Espera ${minutos} min.`, 429, { 'retry-after': String(minutos * 60) });

  const body = await leerJSON(request, 256);
  const pin = body?.pin;
  const ok = typeof pin === 'string' && /^\d{4,12}$/.test(pin) && (await verificarPin(env, pin));
  await registrarIntento(env, ip, ok);
  await auditar(env, request, ok ? 'login' : 'login_fallido');
  if (!ok) {
    await new Promise((r) => setTimeout(r, 400)); // frena ataques automatizados
    return error('PIN incorrecto', 401);
  }
  return json({ ok: true }, 200, { 'set-cookie': await cookieSesion(env, request) });
}

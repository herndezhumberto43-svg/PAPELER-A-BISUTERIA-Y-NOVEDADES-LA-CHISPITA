import { json, error, verificarPin, crearToken, intentosBloqueados, registrarIntento } from '../../../src/lib.js';

// POST /api/admin/login  { pin }
export async function onRequestPost({ request, env }) {
  const ip = request.headers.get('cf-connecting-ip') || 'local';
  const minutos = await intentosBloqueados(env, ip);
  if (minutos) return error(`Demasiados intentos. Espera ${minutos} min.`, 429);

  const { pin } = await request.json().catch(() => ({}));
  const ok = typeof pin === 'string' && pin.length <= 12 && (await verificarPin(env, pin));
  await registrarIntento(env, ip, ok);
  if (!ok) return error('PIN incorrecto', 401);
  return json({ token: await crearToken(env) });
}

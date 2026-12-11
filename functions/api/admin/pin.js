import { json, error, leerJSON, soloAdmin, verificarPin, guardarPin, cookieSesion, auditar } from '../../../src/lib.js';

const debil = (p) => /^(\d)\1+$/.test(p) || '01234567890123456789'.includes(p) || '98765432109876543210'.includes(p);

// POST /api/admin/pin  { actual, nuevo } — cambia el PIN; cierra las demás sesiones y renueva la propia
export const onRequestPost = soloAdmin(async ({ request, env }) => {
  const b = await leerJSON(request, 256);
  if (!b) return error('Datos inválidos');
  const actual = String(b.actual || ''), nuevo = String(b.nuevo || '');
  if (!(await verificarPin(env, actual))) {
    await auditar(env, request, 'pin_cambio_fallido');
    return error('El PIN actual no es correcto', 401);
  }
  if (!/^\d{6,12}$/.test(nuevo)) return error('El nuevo PIN debe tener de 6 a 12 números.');
  if (debil(nuevo)) return error('Ese PIN es muy fácil de adivinar (números repetidos o seguidos).');
  await guardarPin(env, nuevo);
  await auditar(env, request, 'pin_cambiado');
  return json({ ok: true }, 200, { 'set-cookie': await cookieSesion(env, request) });
});

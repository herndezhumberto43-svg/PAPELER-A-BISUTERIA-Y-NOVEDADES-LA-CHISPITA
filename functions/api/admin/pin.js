import { json, error, soloAdmin, verificarPin, guardarPin } from '../../../src/lib.js';

// POST /api/admin/pin  { actual, nuevo } — cambia el PIN (cierra las demás sesiones)
export const onRequestPost = soloAdmin(async ({ request, env }) => {
  const { actual, nuevo } = await request.json().catch(() => ({}));
  if (!(await verificarPin(env, String(actual || '')))) return error('El PIN actual no es correcto', 401);
  if (!/^\d{4,12}$/.test(String(nuevo || ''))) return error('El nuevo PIN debe tener de 4 a 12 números.');
  await guardarPin(env, String(nuevo));
  return json({ ok: true });
});

import { json, cookieSesion } from '../../../src/lib.js';

// POST /api/admin/logout -> borra la cookie de sesión
export async function onRequestPost({ request, env }) {
  return json({ ok: true }, 200, { 'set-cookie': await cookieSesion(env, request, true) });
}

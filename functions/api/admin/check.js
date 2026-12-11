import { json, esAdmin } from '../../../src/lib.js';

// GET /api/admin/check -> ¿hay sesión de admin? y ¿está activo el espacio de fotos (R2)?
export async function onRequestGet({ request, env }) {
  const admin = await esAdmin(request, env);
  return json(admin ? { admin, fotos: !!env.IMAGES } : { admin });
}

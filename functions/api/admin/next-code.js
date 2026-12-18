import { json, error, soloAdmin, siguienteCodigo, CATEGORIAS } from '../../../src/lib.js';

// GET /api/admin/next-code?cat=papeleria -> { codigo: "PAP-021" }  (sugerencia; no reserva nada)
export const onRequestGet = soloAdmin(async ({ request, env }) => {
  const cat = new URL(request.url).searchParams.get('cat');
  if (!CATEGORIAS.includes(cat)) return error('Categoría inválida');
  return json({ codigo: await siguienteCodigo(env, cat) });
});

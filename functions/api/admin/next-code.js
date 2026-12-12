import { json, error, soloAdmin, generadorCodigos, CATEGORIAS } from '../../../src/lib.js';

// GET /api/admin/next-code?cat=papeleria -> { codigo: "PAP-021" }
export const onRequestGet = soloAdmin(async ({ request, env }) => {
  const cat = new URL(request.url).searchParams.get('cat');
  if (!CATEGORIAS.includes(cat)) return error('Categoría inválida');
  const siguiente = await generadorCodigos(env);
  return json({ codigo: siguiente(cat) });
});

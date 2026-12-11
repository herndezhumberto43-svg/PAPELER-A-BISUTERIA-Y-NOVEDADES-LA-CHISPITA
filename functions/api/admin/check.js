import { json, esAdmin } from '../../../src/lib.js';

export async function onRequestGet({ request, env }) {
  return json({ admin: await esAdmin(request, env) });
}

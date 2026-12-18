// Búsqueda inteligente: palabras que la clientela usa para lo mismo.
// Todo va en minúsculas y sin acentos. Para agregar sinónimos, añade palabras a un grupo o crea uno nuevo.

// Grupos de sinónimos: buscar cualquiera muestra los productos que tengan cualquiera de las otras.
export const GRUPOS = [
  ['cuaderno', 'libreta', 'cuadernillo', 'block', 'bloc', 'agenda', 'bitacora', 'scribe'],
  ['lapiz', 'lapices', 'portaminas', 'lapicero'],
  ['pluma', 'boligrafo', 'lapicero', 'bic'],
  ['plumon', 'marcador', 'rotulador', 'marcatexto', 'resaltador', 'subrayador', 'plumin', 'sharpie'],
  ['colores', 'lapices de colores', 'crayola', 'crayon'],
  ['borrador', 'goma de borrar', 'goma'],
  ['sacapuntas', 'afilador', 'tajador'],
  ['pegamento', 'resistol', 'adhesivo', 'pegante', 'silicon', 'kola loka', 'pritt', 'lapiz adhesivo'],
  ['cinta', 'diurex', 'durex', 'masking', 'cinta adhesiva'],
  ['tijera', 'tijeras'],
  ['hoja', 'papel', 'folio'],
  ['foami', 'fomi', 'goma eva'],
  ['carpeta', 'folder', 'archivero', 'portafolio'],
  ['etiqueta', 'sticker', 'calcomania', 'pegatina', 'estampa'],
  ['mochila', 'backpack', 'morral'],
  ['estuche', 'lapicera', 'cartuchera', 'cosmetiquera', 'neceser'],
  ['labial', 'labiales', 'labios', 'pintalabios', 'lipstick', 'brillo labial', 'gloss', 'tinta de labios', 'balsamo labial'],
  ['rimel', 'mascara de pestanas', 'mascara para pestanas', 'pestanina'],
  ['delineador', 'eyeliner', 'lapiz de ojos'],
  ['sombra', 'sombras', 'paleta de sombras'],
  ['perfume', 'locion', 'fragancia', 'colonia', 'body mist', 'splash'],
  ['esmalte', 'barniz', 'pintaunas', 'unas postizas', 'unas'],
  ['arete', 'arracada', 'pendiente', 'topo', 'broquel', 'argolla'],
  ['collar', 'gargantilla', 'cadena', 'choker', 'dije', 'colguije'],
  ['pulsera', 'brazalete', 'esclava', 'manilla'],
  ['anillo', 'sortija'],
  ['liga', 'scrunchie', 'coleta', 'dona para cabello'],
  ['pinza', 'broche', 'pasador', 'gancho para cabello', 'clip para cabello'],
  ['diadema', 'balaca', 'vincha', 'tiara'],
  ['cartera', 'monedero', 'billetera'],
  ['bolsa', 'bolso'],
  ['lentes', 'gafas', 'anteojos'],
  ['cepillo', 'peine'],
  ['peluche', 'osito', 'muneco de peluche'],
  ['muneca', 'barbie'],
  ['carrito', 'carro', 'coche', 'hot wheels', 'auto de juguete'],
  ['pelota', 'balon', 'bola'],
  ['bloques', 'lego', 'armable'],
  ['pop it', 'popit', 'fidget', 'antiestres', 'squishy'],
  ['slime', 'moco'],
  ['taza', 'tarro', 'mug'],
  ['termo', 'botella', 'cilindro', 'vaso'],
  ['globo', 'globos', 'bomba'],
  ['audifonos', 'auriculares', 'cascos'],
  ['funda', 'case', 'protector'],
  ['cargador', 'cable'],
];

// Búsquedas generales: muestran productos relacionados (en un solo sentido).
export const RELACIONADOS = {
  regalo: ['regalo', 'bolsa de regalo', 'papel regalo', 'papel de regalo', 'envoltura', 'caja', 'taza', 'termo', 'peluche', 'llavero', 'portarretrato', 'alcancia', 'perfume', 'tarjeta', 'globo', 'vela', 'cojin', 'detalle'],
  fiesta: ['globo', 'vela', 'pinata', 'confeti', 'serpentina', 'gorrito', 'bolo', 'desechable', 'fiesta', 'cumpleanos'],
  cumpleanos: ['globo', 'vela', 'pinata', 'confeti', 'serpentina', 'gorrito', 'tarjeta', 'bolsa de regalo', 'cumpleanos'],
  escolar: ['cuaderno', 'libreta', 'lapiz', 'pluma', 'colores', 'borrador', 'sacapuntas', 'regla', 'tijera', 'pegamento', 'mochila', 'estuche', 'escolar'],
  utiles: ['cuaderno', 'libreta', 'lapiz', 'pluma', 'colores', 'borrador', 'sacapuntas', 'regla', 'tijera', 'pegamento', 'mochila', 'estuche', 'escolar'],
  escuela: ['cuaderno', 'libreta', 'lapiz', 'pluma', 'colores', 'borrador', 'sacapuntas', 'regla', 'tijera', 'pegamento', 'mochila', 'estuche', 'escolar'],
  oficina: ['folder', 'carpeta', 'clip', 'grapa', 'engrapadora', 'pluma', 'hoja', 'sobre', 'post it', 'calculadora'],
  maquillaje: ['maquillaje', 'labial', 'gloss', 'rimel', 'delineador', 'sombra', 'rubor', 'base', 'polvo', 'brocha', 'cosmetico', 'iluminador'],
  cosmetico: ['maquillaje', 'labial', 'gloss', 'rimel', 'delineador', 'sombra', 'rubor', 'base', 'polvo', 'brocha', 'cosmetico'],
  belleza: ['maquillaje', 'labial', 'gloss', 'rimel', 'delineador', 'sombra', 'perfume', 'esmalte', 'cepillo', 'crema'],
  joya: ['arete', 'collar', 'pulsera', 'anillo', 'cadena', 'dije', 'bisuteria', 'tobillera', 'brazalete'],
  accesorio: ['arete', 'collar', 'pulsera', 'anillo', 'liga', 'pinza', 'diadema', 'broche', 'pasador', 'lentes', 'reloj', 'llavero'],
  cabello: ['liga', 'pinza', 'diadema', 'broche', 'pasador', 'scrunchie', 'tiara', 'cepillo', 'peine'],
  pelo: ['liga', 'pinza', 'diadema', 'broche', 'pasador', 'scrunchie', 'tiara', 'cepillo', 'peine'],
  juguete: ['juguete', 'juego de mesa', 'pelota', 'muneca', 'carrito', 'peluche', 'rompecabezas', 'bloques', 'lego', 'pop it', 'slime', 'yoyo', 'trompo', 'loteria', 'game', 'didactico', 'jugueteria'],
  nino: ['juguete', 'pelota', 'muneca', 'carrito', 'peluche', 'rompecabezas', 'bloques', 'pop it', 'slime', 'yoyo', 'jugueteria', 'infantil'],
  nina: ['juguete', 'muneca', 'peluche', 'pop it', 'slime', 'diadema', 'liga', 'pulsera', 'jugueteria', 'infantil'],
  bebe: ['sonaja', 'mordedera', 'peluche', 'bebe', 'didactico'],
  novia: ['peluche', 'taza', 'globo', 'corazon', 'tarjeta', 'perfume', 'collar', 'pulsera', 'arete', 'chocolate'],
  novio: ['peluche', 'taza', 'globo', 'corazon', 'tarjeta', 'perfume', 'termo', 'llavero', 'cartera', 'reloj'],
  amor: ['peluche', 'taza', 'globo', 'corazon', 'tarjeta', 'amor'],
  valentin: ['peluche', 'taza', 'globo', 'corazon', 'tarjeta', 'amor'],
  mama: ['taza', 'perfume', 'collar', 'pulsera', 'arete', 'cojin', 'portarretrato', 'mama', 'flor'],
  navidad: ['navidad', 'navideno', 'esfera', 'santa', 'reno', 'arbol', 'bolsa de regalo', 'papel regalo', 'calcetin'],
  manualidad: ['foami', 'fomi', 'cartulina', 'pegamento', 'silicon', 'diamantina', 'brillantina', 'lentejuela', 'pintura', 'pincel', 'tijera', 'abatelenguas', 'liston'],
  dibujo: ['colores', 'crayola', 'acuarela', 'pintura', 'pincel', 'lapiz', 'plumon', 'marcador', 'cuaderno de dibujo', 'block'],
  pintar: ['colores', 'crayola', 'acuarela', 'pintura', 'pincel', 'tempera', 'plumon'],
  escribir: ['pluma', 'boligrafo', 'lapiz', 'plumon', 'marcador', 'cuaderno', 'libreta'],
  celular: ['funda', 'case', 'mica', 'cargador', 'cable', 'audifonos', 'soporte'],
};

// Palabras que no ayudan a buscar.
const VACIAS = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'lo', 'un', 'una', 'unos', 'para', 'con', 'sin', 'y', 'o', 'e', 'en', 'por', 'a', 'al',
  'cosa', 'cosas', 'algo', 'articulo', 'articulos', 'producto', 'productos', 'tipo', 'que', 'mi', 'tu', 'su', 'quiero', 'busco', 'hay', 'tienen', 'venden', 'tienes', 'me', 'se']);

/** Plural → singular sencillo: lapices→lapiz, collares→collar, cuadernos→cuaderno. */
export function singular(w) {
  if (w.length > 4 && w.endsWith('ces')) return w.slice(0, -3) + 'z';
  if (w.length > 4 && w.endsWith('es') && 'lrndjy'.includes(w[w.length - 3])) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
}

// ¿La palabra buscada se refiere a este término? (regalar≈regalo, labi≈labial, lapices≈lapiz)
function parecida(w, term) {
  if (w === term || singular(term) === w) return true;
  if (term.includes(' ')) return false;                     // frases: solo si coinciden completas
  if (w.length >= 4 && term.startsWith(w)) return true;   // mientras escriben: "labi" → labial
  let i = 0;
  while (i < w.length && i < term.length && w[i] === term[i]) i++;
  return i >= 5 && w.length <= i + 3 && term.length <= i + 3; // regalar ≈ regalo
}

/** Palabras útiles de la búsqueda, ya normalizadas. */
export function palabrasDe(q) {
  const todas = q.split(' ').filter(Boolean).slice(0, 6);
  const utiles = todas.filter((w) => !VACIAS.has(w));
  return (utiles.length ? utiles : todas).map((w) => (w.length > 3 ? singular(w) : w));
}

/** Términos que cuentan como coincidencia para una palabra (incluye la propia palabra). Máx. 14. */
export function expandir(w) {
  const out = new Set([w]);
  if (w.length >= 3) {
    for (const g of GRUPOS) if (g.some((t) => parecida(w, t))) g.forEach((t) => out.add(t));
    for (const [k, terms] of Object.entries(RELACIONADOS)) if (parecida(w, k)) terms.forEach((t) => out.add(t));
  }
  return [...out].slice(0, 14);
}

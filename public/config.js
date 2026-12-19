// =====================================================================
//  CONFIGURACIÓN DE LA TIENDA (datos visibles para el cliente)
//  Las credenciales de base de datos e imágenes van en wrangler.toml
//  y el PIN/secretos en Cloudflare Pages > Settings > Variables.
// =====================================================================
window.TIENDA = {
  nombre: 'Papelería, Bisutería Y Novedades La Chispita',
  whatsapp: '529992281699',               // número para pedidos (formato wa.me, sin +)
  whatsappVisible: '+52 999 228 1699',
  direccion: 'C. 134 x 55 y 53, Col. El Porvenir, Mérida, Yuc.',
  mapa: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Calle 134 x 55 y 53, El Porvenir, Mérida, Yucatán'),
  horarios: [
    ['Lunes a Viernes', '7:00 a.m. – 10:00 p.m.'],
    ['Sábado y Domingo', '9:00 a.m. – 7:00 p.m.'],
  ],
  minimoDomicilio: 150,                   // total mínimo (MXN, con descuentos) para entrega a domicilio
  productosPorPagina: 24,

  // Anuncios de la pantalla de Inicio (giran solos). "ir" abre una categoría; "buscar" hace una búsqueda.
  // tono: fucsia | violeta | coral | noche
  anuncios: [
    { emoji: '🛵', titulo: '¡Te lo llevamos a casa!', texto: 'Envío a domicilio en compras desde $150.', boton: 'Ver productos', ir: 'todos', tono: 'fucsia' },
    { emoji: '🎒', titulo: 'Todo para la escuela', texto: 'Cuadernos, colores, plumas y más en un solo lugar.', boton: 'Ver papelería', ir: 'papeleria', tono: 'violeta' },
    { emoji: '💎', titulo: 'Brilla todos los días', texto: 'Aretes, collares y pulseras a precios chispa.', boton: 'Ver bisutería', ir: 'bisuteria', tono: 'noche' },
    { emoji: '🎁', titulo: '¿Buscas un regalo?', texto: 'Tazas, peluches, bolsas de regalo y detalles bonitos.', boton: 'Ver ideas', buscar: 'regalo', tono: 'coral' },
    { emoji: '🧸', titulo: 'Juguetes que hacen reír', texto: 'Diversión para los peques de la casa.', boton: 'Ver juguetería', ir: 'jugueteria', tono: 'violeta' },
  ],
  // Para saber si la tienda está abierta ahora (0 = domingo … 6 = sábado; horas en formato 24 h).
  horarioSemana: { 0: [9, 19], 1: [7, 22], 2: [7, 22], 3: [7, 22], 4: [7, 22], 5: [7, 22], 6: [9, 19] },
};

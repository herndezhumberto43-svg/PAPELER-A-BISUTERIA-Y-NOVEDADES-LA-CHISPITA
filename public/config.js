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
};

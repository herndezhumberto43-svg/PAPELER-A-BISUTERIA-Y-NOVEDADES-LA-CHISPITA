# Papelería, Bisutería Y Novedades La Chispita — Tienda online (PWA)

Tienda instalable (PWA) en fucsia y negro para **La Chispita**, C. 134 x 55 y 53, Col. El Porvenir, Mérida, Yuc.
Los pedidos llegan por **WhatsApp** (+52 999 228 1699). Funciona en **Cloudflare Pages** con **D1** (base de datos) y **R2** (fotos).

## Qué incluye
- **Tienda pública:** escaparate giratorio (se pausa al tocarlo o pasar el cursor), banner de ofertas automático, insignias `-15% OFF` / `OFERTA` / `AGOTADO`, búsqueda instantánea por nombre, código o categoría, filtros (Todos, Papelería, Bisutería, Novedades, Ofertas), carga por bloques para miles de productos.
- **Carrito y pedido:** recoger en tienda o entrega a domicilio (esta se activa con pedidos desde **$150**; antes aparece bloqueada con el motivo; el mínimo se cambia en `public/config.js`), subtotal / descuentos / total en MXN, y envío del pedido ya formateado a WhatsApp.
- **Menú (☰):** dónde estamos, horarios, WhatsApp, instalar la app, términos, privacidad y cookies.
- **Modo administrador (candado 🔒 al fondo del menú, con PIN):**
  - Escribir o escanear un **código**: si ya existe se cargan sus datos para editarlo; si no, queda listo para registrarlo.
  - Precio, descuento (% o $), categoría, Disponible/Agotado, destacado en escaparate, foto (se comprime sola).
  - **Oferta destacada**: aviso general con descuento opcional para toda la tienda o una categoría.
  - Marcar agotado/disponible y eliminar, con confirmación (palomita “Sí, estoy seguro” + Aceptar).
  - Cambiar el PIN.
- **Seguridad:** ver la sección *Seguridad* abajo.

## Estructura
```
public/            Sitio (HTML, CSS, JS, manifest, service worker, íconos)
  config.js        ← datos visibles de la tienda (WhatsApp, dirección, horarios)
functions/         API (Cloudflare Pages Functions)
src/lib.js         Lógica compartida (precios, PIN, sesiones, validación)
db/schema.sql      Esquema de la base de datos
db/seed.sql        Productos de ejemplo (opcional)
wrangler.toml      ← configuración de D1 y R2 (pegar aquí el ID de la base)
```

## Puesta en marcha (una sola vez)
Necesitas una cuenta de Cloudflare y Node.js 20+.

```bash
npm install
npx wrangler login
npx wrangler d1 create la-chispita-db          # copia el database_id
npx wrangler r2 bucket create la-chispita-imagenes   # opcional: fotos (luego activa el bloque R2 en wrangler.toml)
```
1. Pega el `database_id` en **`wrangler.toml`** (`PEGA-AQUI-TU-DATABASE-ID`).
2. Crea las tablas: `npm run db:init` (y, si quieres productos de ejemplo, `npm run db:seed`).
3. Sube el repositorio a GitHub y en Cloudflare: **Workers & Pages → Create → Pages → Connect to Git**.
   - Build command: *(vacío)* · Build output directory: `public`
   - Cloudflare lee los enlaces a D1 y R2 desde `wrangler.toml`.
4. En el proyecto de Pages → **Settings → Variables and Secrets** agrega como *Secret*:
   - `SESSION_SECRET`: una frase larga y aleatoria de **24 caracteres o más** (obligatorio: sin ella el modo administrador no abre).
   - `ADMIN_PIN`: tu PIN inicial (si no lo pones es `1234`). **Cámbialo** al primer ingreso desde el menú de administrador (el nuevo PIN debe tener 6 a 12 números y no puede ser repetido ni seguido, como 111111 o 123456).
5. Vuelve a desplegar. Cada `git push` publica la nueva versión.

## Escáner con la cámara, código sugerido y categoría automática

En modo administrador:

- **📷 Escanear** (en la ficha de producto y en el buscador): abre la cámara del celular o tablet y lee el código de barras o QR. Si el código ya existe, se carga para editar. Funciona en iPhone (lector ZXing incluido en `public/vendor/`) y usa el lector nativo del navegador cuando existe.
- **Código sugerido**: si el producto no trae código, la app propone el siguiente libre de su categoría (`PAP-021`, `JUG-007`…). Solo se usa al tocar «Usar este». Si dos personas usan la misma sugerencia a la vez, el servidor no sobrescribe: avisa que el código ya existe.
- **Categoría sugerida por el nombre**: con palabras clave (aretes → Bisutería, pelota → Juguetería, taza → Novedades…). Si eliges la categoría a mano, ya no se cambia sola.

### Categoría Juguetería (una sola vez)

Antes de aceptar el cambio, en Cloudflare: **Storage & Databases → D1 → la-chispita-db → Console**, pega todo el contenido de [`db/migraciones/001-jugueteria.sql`](db/migraciones/001-jugueteria.sql) y ejecútalo. Conserva todos los productos (al final muestra cuántos).

## Búsqueda inteligente

La clientela no tiene que escribir el nombre exacto: cada palabra cuenta también con sus sinónimos (libreta = cuaderno, labial = gloss, arracada = arete…), los plurales (lápices → lápiz) y las búsquedas generales traen lo relacionado (regalo → bolsas de regalo, tazas, peluches…; escuela → útiles). Si no hay nada con todas las palabras, se relaja la búsqueda ("labial rojo" → labiales). Los sinónimos están en [`src/sinonimos.js`](src/sinonimos.js).

Para marcas o nombres que no dicen qué son (p. ej. "Maybelline Superstay"), en la ficha del producto hay un campo opcional **Palabras para búsqueda** (p. ej. "labial, maquillaje").

## Pantalla de Inicio

- **Anuncios que giran solos** (cada 5,5 s; se pausan al tocarlos). Se editan en `public/config.js` → `anuncios`. Se agregan solos el de la oferta activa y el de "abierto ahora / a qué hora abrimos" (según `horarioSemana`, hora de Mérida).
- **Accesos a las secciones**, la ruleta de **Destacados** y **Recomendados para ti**: de 6 a 15 productos al azar según el ancho de la pantalla (3 filas completas).
- **Los clientes también vieron**: lo que más agregan al carrito en los últimos 60 días (mínimo 2 veces). Es anónimo: cada visitante cuenta como máximo una vez por producto al día y de la IP solo se guarda un resumen que cambia cada día. Las tablas se crean solas. Mientras haya menos de 4 productos con datos, la fila no aparece.
- Las categorías muestran directamente sus productos; "Ver todo el catálogo" muestra todo.

## Descargar todos los productos

En modo administrador, el botón **⬇️ Descargar productos** baja un archivo `productos-la-chispita-AAAA-MM-DD.csv`
con todo el catálogo (código, nombre, categoría, precio, precio con descuento, disponibilidad, palabras de búsqueda,
enlace de la foto y fechas). Abre en Excel, Numbers o Google Sheets y sirve de respaldo o para pasar los productos
a otro sistema. Solo funciona con sesión de administrador (`GET /api/admin/export`) y queda en la bitácora.

## Textos legales

Términos y condiciones (sin cambios ni devoluciones), Aviso de privacidad (LFPDPPP) y Cookies están en `public/index.html`
(plantillas `legal-*`), con fecha de última actualización. El carrito pide aceptar con una casilla antes de enviar;
la aceptación se recuerda por versión (`LEGAL_VER` en `public/app.js`): si cambias los textos de forma importante,
cambia esa fecha y se volverá a pedir. No hay cookies opcionales ni rastreo, por eso no hay banner de cookies.
Recomendación: que un abogado o PROFECO revise los textos.

## Seguridad
Lo que ya hace la app:
- **Nadie puede editar sin PIN.** Cada cambio se valida en el servidor; los botones ocultos no bastan para modificar nada.
- **Sesión protegida:** cookie `HttpOnly`, `Secure`, `SameSite=Strict`, válida 8 h. El código de la página no puede leerla y otros sitios no pueden usarla. Al cambiar el PIN se cierran todas las sesiones.
- **PIN guardado con PBKDF2** (100 000 rondas y sal), nunca en texto plano.
- **Freno a ataques de PIN:** 5 fallos por IP = 15 min de bloqueo; 30 fallos en total (ataque desde muchas IP) = acceso en pausa 15 min.
- **Anti-CSRF:** solo se aceptan cambios enviados desde la propia página (se revisa el origen).
- **Política de seguridad de contenido (CSP) estricta:** solo se ejecuta el código propio del sitio; no se puede incrustar la tienda en otra página (anti-clickjacking); HTTPS obligatorio (HSTS).
- **Validación de todo lo que entra:** tamaños máximos, textos limpios de caracteres invisibles, precios y descuentos con rango, y las fotos se revisan por su contenido real (solo JPG, PNG o WebP de hasta 2 MB).
- **Sin filtrar detalles internos:** los errores se muestran genéricos al público y completos solo en los registros de Cloudflare.
- **Bitácora (`audit_log`)** de entradas, intentos fallidos y cada cambio (crear, editar, agotar, eliminar, ofertas, PIN), con fecha e IP:
  ```bash
  npx wrangler d1 execute la-chispita-db --remote --command "SELECT * FROM audit_log ORDER BY ts DESC LIMIT 50"
  ```

Lo que conviene activar en tus cuentas (no se puede hacer desde el código):
1. **Verificación en dos pasos (2FA)** en Cloudflare, GitHub y el correo de esas cuentas. Es la protección más importante.
2. En Cloudflare → tu dominio → **Security**: activa *Bot Fight Mode* y una regla de *Rate limiting* para `/api/admin/login`.
3. En GitHub → Settings → Branches: protege la rama principal para que nadie publique cambios sin revisión.
4. Nunca compartas el PIN ni `SESSION_SECRET` por chat; si sospechas que alguien lo sabe, cambia el PIN (y el secreto en Cloudflare).

## Desarrollo local
```bash
cp .dev.vars.example .dev.vars
npm run db:init:local && npm run db:seed:local
npm run dev            # http://localhost:8788
```

## Notas
- Si cambias el diseño, sube `VERSION` en `public/service-worker.js` para que las apps instaladas se actualicen al momento.
- Precios y descuentos se calculan en el servidor; si un producto tiene descuento propio y además hay oferta general, se aplica el mayor.
- El costo de envío a domicilio no se calcula en la web: se confirma por WhatsApp.

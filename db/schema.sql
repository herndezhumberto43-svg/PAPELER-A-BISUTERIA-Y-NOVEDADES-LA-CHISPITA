-- Esquema inicial de La Chispita (Cloudflare D1 / SQLite)
-- Ejecutar con: npm run db:init   (o db:init:local para desarrollo)

CREATE TABLE IF NOT EXISTS products (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo          TEXT    NOT NULL UNIQUE COLLATE NOCASE,   -- PAP-001, BIS-012, código de barras...
  nombre          TEXT    NOT NULL,
  categoria       TEXT    NOT NULL CHECK (categoria IN ('papeleria','bisuteria','novedades','jugueteria')),
  precio          REAL    NOT NULL CHECK (precio >= 0),     -- precio base en MXN
  descuento_tipo  TEXT    NOT NULL DEFAULT 'ninguno' CHECK (descuento_tipo IN ('ninguno','porcentaje','monto')),
  descuento_valor REAL    NOT NULL DEFAULT 0 CHECK (descuento_valor >= 0),
  destacado       INTEGER NOT NULL DEFAULT 0,               -- 1 = aparece en el escaparate giratorio
  disponible      INTEGER NOT NULL DEFAULT 1,               -- 1 = Disponible, 0 = Agotado
  imagen          TEXT,                                     -- clave del archivo en R2
  busqueda        TEXT    NOT NULL DEFAULT '',              -- texto normalizado (sin acentos) para buscar
  creado          TEXT    NOT NULL DEFAULT (datetime('now')),
  actualizado     TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_products_categoria ON products (categoria, nombre);
CREATE INDEX IF NOT EXISTS idx_products_nombre    ON products (nombre);
CREATE INDEX IF NOT EXISTS idx_products_destacado ON products (destacado, disponible);
CREATE INDEX IF NOT EXISTS idx_products_oferta    ON products (descuento_tipo, descuento_valor);

-- Ajustes generales: promoción destacada, hash del PIN, etc.
CREATE TABLE IF NOT EXISTS settings (
  clave TEXT PRIMARY KEY,
  valor TEXT NOT NULL
);

-- Freno a intentos de PIN por fuerza bruta
CREATE TABLE IF NOT EXISTS login_attempts (
  ip       TEXT PRIMARY KEY,
  intentos INTEGER NOT NULL DEFAULT 0,
  ultimo   INTEGER NOT NULL DEFAULT 0
);

INSERT OR IGNORE INTO settings (clave, valor) VALUES
  ('promo', '{"activa":false,"titulo":"","mensaje":"","porcentaje":0,"categoria":"todas"}');

-- Bitácora de seguridad: entradas al modo admin, intentos fallidos y cada cambio en la tienda.
-- Consultar con: npx wrangler d1 execute la-chispita-db --remote --command "SELECT * FROM audit_log ORDER BY ts DESC LIMIT 50"
CREATE TABLE IF NOT EXISTS audit_log (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  ts      TEXT NOT NULL,
  ip      TEXT NOT NULL,
  accion  TEXT NOT NULL,
  detalle TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_audit_ts ON audit_log (ts);

-- "Los clientes también vieron": cuántas veces se agregó cada producto al carrito (anónimo).
-- (La app también las crea sola si no existen.)
CREATE TABLE IF NOT EXISTS popularidad (
  codigo TEXT PRIMARY KEY COLLATE NOCASE,
  veces  INTEGER NOT NULL DEFAULT 0,
  ultimo TEXT NOT NULL
);
-- Una vez por producto y visitante al día (se guarda un resumen de la IP que cambia cada día, no la IP).
CREATE TABLE IF NOT EXISTS pop_visitas (
  visitante TEXT NOT NULL,
  codigo    TEXT NOT NULL,
  dia       TEXT NOT NULL,
  PRIMARY KEY (visitante, codigo)
);

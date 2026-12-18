-- Migración 001: agrega la categoría "Juguetería".
-- Ejecutar UNA sola vez en Cloudflare: Storage & Databases > D1 > la-chispita-db > Console
-- (pegar todo y ejecutar). Conserva todos los productos, fotos y códigos.
-- SQLite no permite cambiar la regla de categorías, así que se copia la tabla con la regla nueva.

CREATE TABLE products_nueva (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo          TEXT    NOT NULL UNIQUE COLLATE NOCASE,
  nombre          TEXT    NOT NULL,
  categoria       TEXT    NOT NULL CHECK (categoria IN ('papeleria','bisuteria','novedades','jugueteria')),
  precio          REAL    NOT NULL CHECK (precio >= 0),
  descuento_tipo  TEXT    NOT NULL DEFAULT 'ninguno' CHECK (descuento_tipo IN ('ninguno','porcentaje','monto')),
  descuento_valor REAL    NOT NULL DEFAULT 0 CHECK (descuento_valor >= 0),
  destacado       INTEGER NOT NULL DEFAULT 0,
  disponible      INTEGER NOT NULL DEFAULT 1,
  imagen          TEXT,
  busqueda        TEXT    NOT NULL DEFAULT '',
  creado          TEXT    NOT NULL DEFAULT (datetime('now')),
  actualizado     TEXT    NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO products_nueva (id, codigo, nombre, categoria, precio, descuento_tipo, descuento_valor, destacado, disponible, imagen, busqueda, creado, actualizado)
  SELECT id, codigo, nombre, categoria, precio, descuento_tipo, descuento_valor, destacado, disponible, imagen, busqueda, creado, actualizado FROM products;
DROP TABLE products;
ALTER TABLE products_nueva RENAME TO products;
CREATE INDEX IF NOT EXISTS idx_products_categoria ON products (categoria, nombre);
CREATE INDEX IF NOT EXISTS idx_products_nombre    ON products (nombre);
CREATE INDEX IF NOT EXISTS idx_products_destacado ON products (destacado, disponible);
CREATE INDEX IF NOT EXISTS idx_products_oferta    ON products (descuento_tipo, descuento_valor);
SELECT COUNT(*) AS productos_conservados FROM products;

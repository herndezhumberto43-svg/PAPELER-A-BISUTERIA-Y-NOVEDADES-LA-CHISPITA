-- Productos de ejemplo (opcional). Bórralos desde el modo administrador cuando cargues los reales.
-- Ejecutar con: npm run db:seed   (o db:seed:local)
INSERT OR IGNORE INTO products (codigo, nombre, categoria, precio, descuento_tipo, descuento_valor, destacado, disponible, busqueda) VALUES
 ('PAP-001','Cuaderno profesional 100 hojas cuadro grande','papeleria',48,'ninguno',0,1,1,'pap-001 cuaderno profesional 100 hojas cuadro grande papeleria'),
 ('PAP-002','Set de 12 plumones pastel','papeleria',95,'porcentaje',15,1,1,'pap-002 set de 12 plumones pastel papeleria'),
 ('PAP-003','Washi tape decorativo (3 piezas)','papeleria',39,'ninguno',0,1,1,'pap-003 washi tape decorativo 3 piezas papeleria'),
 ('PAP-004','Lápices de colores 24 piezas','papeleria',85,'monto',10,0,1,'pap-004 lapices de colores 24 piezas papeleria'),
 ('PAP-005','Pegamento en barra 40 g','papeleria',22,'ninguno',0,0,1,'pap-005 pegamento en barra 40 g papeleria'),
 ('PAP-006','Juego de geometría escolar','papeleria',35,'ninguno',0,0,0,'pap-006 juego de geometria escolar papeleria'),
 ('PAP-007','Stickers kawaii (hoja)','papeleria',15,'ninguno',0,0,1,'pap-007 stickers kawaii hoja papeleria'),
 ('BIS-001','Aretes de corazón dorados','bisuteria',65,'ninguno',0,1,1,'bis-001 aretes de corazon dorados bisuteria'),
 ('BIS-002','Collar de perlas sintéticas','bisuteria',120,'porcentaje',20,1,1,'bis-002 collar de perlas sinteticas bisuteria'),
 ('BIS-003','Pulsera de chaquira multicolor','bisuteria',45,'ninguno',0,0,1,'bis-003 pulsera de chaquira multicolor bisuteria'),
 ('BIS-004','Broches para cabello (6 pzas)','bisuteria',38,'ninguno',0,0,1,'bis-004 broches para cabello 6 pzas bisuteria'),
 ('BIS-005','Anillo ajustable con flor','bisuteria',30,'ninguno',0,0,1,'bis-005 anillo ajustable con flor bisuteria'),
 ('NOV-001','Peluche llavero gatito','novedades',55,'ninguno',0,1,1,'nov-001 peluche llavero gatito novedades'),
 ('NOV-002','Termo decorado 500 ml','novedades',150,'monto',25,1,1,'nov-002 termo decorado 500 ml novedades'),
 ('NOV-003','Lámpara LED de noche','novedades',180,'ninguno',0,0,1,'nov-003 lampara led de noche novedades'),
 ('NOV-004','Bolsa de regalo mediana','novedades',18,'ninguno',0,0,1,'nov-004 bolsa de regalo mediana novedades'),
 ('NOV-005','Globo metálico de cumpleaños','novedades',35,'ninguno',0,0,1,'nov-005 globo metalico de cumpleanos novedades');

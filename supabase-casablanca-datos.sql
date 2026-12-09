-- Catalogo de ejemplo (precios inventados). No sobrescribe lo que ya exista.
insert into public.productos (id, cat, nombre, detalle, precio, precio_oferta, foto, destacado, agotado, activo, orden) values
('blanco-valle', 'aguardiente', 'Aguardiente Blanco del Valle', 'Sin azúcar · 750 ml', 47500, 0, 'assets/img/productos/blanco-valle.jpg', true, false, true, 0),
('antioqueno', 'aguardiente', 'Aguardiente Antioqueño', '750 ml', 52000, 47900, 'assets/img/productos/antioqueno.jpg', false, false, true, 1),
('nectar', 'aguardiente', 'Aguardiente Néctar', '750 ml', 54000, 0, 'assets/img/productos/nectar.jpg', false, false, true, 2),
('viejo-caldas', 'ron', 'Ron Viejo de Caldas', '750 ml', 52500, 0, 'assets/img/productos/viejo-caldas.jpg', true, false, true, 3),
('medellin', 'ron', 'Ron Medellín 3 Años', '750 ml', 52000, 0, 'assets/img/productos/medellin.jpg', false, false, true, 4),
('old-parr', 'whisky', 'Old Parr 12 años', '750 ml', 139500, 0, 'assets/img/productos/old-parr.jpg', true, false, true, 5),
('buchanans', 'whisky', 'Buchanan''s Deluxe 12 años', '750 ml', 159000, 0, 'assets/img/productos/buchanans.jpg', true, false, true, 6),
('jw-red', 'whisky', 'Johnnie Walker Red Label', '700 ml', 89000, 79900, 'assets/img/productos/jw-red.jpg', false, false, true, 7),
('jose-cuervo', 'tequila', 'José Cuervo Especial', '750 ml', 72000, 0, 'assets/img/productos/jose-cuervo.jpg', false, false, true, 8),
('don-julio', 'tequila', 'Don Julio Reposado', '700 ml', 295000, 0, 'assets/img/productos/don-julio.jpg', true, false, true, 9),
('absolut', 'vodka', 'Absolut Original', '700 ml', 89000, 0, 'assets/img/productos/absolut.jpg', false, false, true, 10),
('smirnoff', 'vodka', 'Smirnoff Red', '700 ml', 46000, 0, 'assets/img/productos/smirnoff.jpg', false, false, true, 11),
('tanqueray', 'ginebra', 'Tanqueray London Dry', '700 ml', 115000, 0, 'assets/img/productos/tanqueray.jpg', true, false, true, 12),
('beefeater', 'ginebra', 'Beefeater London Dry', '700 ml', 88000, 0, 'assets/img/productos/beefeater.jpg', false, false, true, 13),
('casillero', 'vino', 'Casillero del Diablo Cabernet', '750 ml', 46000, 0, 'assets/img/productos/casillero.jpg', false, false, true, 14),
('gato-negro', 'vino', 'Gato Negro Merlot', '750 ml', 29000, 0, 'assets/img/productos/gato-negro.jpg', false, false, true, 15),
('jp-chenet', 'vino', 'JP Chenet Ice Edition Rosado', '750 ml', 56000, 0, 'assets/img/productos/jp-chenet.jpg', true, false, true, 16),
('club-colombia', 'cerveza', 'Club Colombia Dorada', 'Six pack · 330 ml', 24000, 0, 'assets/img/productos/club-colombia.jpg', false, false, true, 17),
('poker', 'cerveza', 'Poker', 'Six pack en lata · 330 ml', 21600, 0, 'assets/img/productos/poker.jpg', false, false, true, 18),
('corona', 'cerveza', 'Corona Extra', 'Six pack · 330 ml', 27000, 24500, 'assets/img/productos/corona.jpg', true, false, true, 19)
on conflict (id) do nothing;
insert into public.promociones (id, titulo, texto, etiqueta, estilo, enlace, boton, desde, hasta, activa) values
('p-bienvenida', 'Ofertas de la casa', 'Precios especiales en aguardiente, whisky y cerveza. Consulta por WhatsApp.', 'Ofertas', 'rojo', 'ofertas', 'Ver ofertas', null, '2027-01-08', true),
('p-whisky', 'Elige tu whisky', 'De Johnnie Walker a Buchanan''s: la botella para cada ocasion.', 'Whisky', 'negro', 'catalogo.html?cat=whisky', 'Ver whiskies', null, null, true)
on conflict (id) do nothing;

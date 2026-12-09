# Panel de empleados · Casablanca Store

Entrar: `panel.html` (también hay un enlace discreto "Acceso empleados" en el pie del sitio).

## Qué pueden hacer los empleados
- **Productos:** cambiar el precio y el precio de oferta escribiendo en la tabla (se guarda al presionar Enter o salir del campo), marcar agotado, destacar en la portada, editar, subir foto y crear productos.
- **Cambios por lote:** marcar varios productos y subir/bajar precios en %, aplicar o quitar ofertas, agotar, destacar. Cada lote se puede **deshacer** desde el aviso.
- **Promociones:** crear banners para la portada con título, etiqueta, texto, color (negro/rojo/blanco), imagen y **fechas** (empiezan y terminan solas). Vista previa en vivo.
- **Historial:** quién cambió qué y cuándo.
- **Ajustes (solo admin):** WhatsApp de cada sede y mensaje por defecto.
- Roles: `admin` (todo, incluido eliminar y ajustes) y `empleado` (precios, productos, promociones).

## Modo prueba (por defecto)
Mientras `assets/js/config.js` tenga `url` vacío, todo funciona pero **solo en el navegador de quien lo usa**. Sirve para probar y enseñar el panel; no es para el día a día.

## Conectar Supabase (para que todos vean lo mismo)
1. Crear un proyecto nuevo en supabase.com (uno solo de Casablanca).
2. SQL Editor → pegar `supabase-casablanca.sql` → Run. Al final del archivo está cómo crear el primer administrador y a cada empleado.
3. Project Settings → API: copiar la URL y la llave pública (*publishable* / *anon*) en `assets/js/config.js`.
4. Entrar a `panel.html` como admin → Ajustes → **Cargar catálogo de ejemplo** (sube los 20 productos con precios de ejemplo) y editar los precios reales.

La llave pública es segura de publicar: el público solo puede **leer** lo visible; cambiar datos exige haber iniciado sesión con un usuario que esté en `perfiles`.

## Importante antes de publicar
- Los precios de `data.js` son de **ejemplo**; los reales los cargan los empleados.
- Las fotos son provisionales (de Olímpica y Jumbo): cambiarlas por fotos propias desde el panel.
- Los WhatsApp están asignados así: 318 249 4414 → Sede Centro, 315 568 0185 → Sede El Jorge (confirmar).

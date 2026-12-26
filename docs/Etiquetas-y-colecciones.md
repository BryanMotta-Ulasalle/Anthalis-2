# Colecciones y etiquetas

La web agrupa las seis categorías actuales en tres: Detalles (incluye Sorpresa
Premium), Princesa (incluye Princesa Premium) y Reyna (incluye Reyna Premium).
No hace falta renombrar categorías ni mover filas en Google Sheets. Los IDs,
imágenes, precios y pedidos se conservan. Los enlaces antiguos siguen abriendo
la colección correspondiente. Otras categorías ocultas no se reactivan.

Las etiquetas aparecen debajo de la imagen, antes del nombre, tanto en el
catálogo como en Ramos destacados. No se incorporan a las fotografías.

## Administrar en Google Sheets

Añade dos columnas opcionales en `productos`: `premium` y `buchon` (sin tilde).

| premium | buchon | Etiquetas visibles |
| --- | --- | --- |
| NO | NO | Clásica |
| SI | NO | Premium |
| NO | SI | Buchón |
| SI | SI | Premium y Buchón |

Sin columna o con celda vacía, los productos de las antiguas categorías Premium
mantienen Premium. Buchón se reconoce únicamente si su descripción ya dice
«buchón»; no se deduce por la cantidad de rosas ni por una fotografía. Para
cambiar esa selección, escribe SI o NO explícitamente. El resto muestra Clásica.

Si más adelante mueves productos a las categorías principales en la hoja,
completa antes ambas columnas para conservar sus etiquetas. No borres categorías
anteriores mientras tengan productos asociados. Ocultar una categoría de origen
oculta sus productos; ocultar la principal también oculta sus variantes.

Nombre y descripción de las colecciones se toman de sus filas principales en
`categorias`. Detalles ahora incluye seis diseños en el conjunto inicial, por
lo que el negocio puede actualizar su descripción si desea abarcar todos sus
tamaños. Los conteos se calculan automáticamente con productos visibles. El
orden manual del catálogo sigue usando `orden_destacados`.

Los cambios de celdas pueden tardar diez minutos más la demora de publicación de
Google. Esta implementación no modifica la hoja conectada ni publica la web.

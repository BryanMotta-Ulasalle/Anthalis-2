# Catálogo Anthalis 2027

La versión completa está en `outputs/anthalis-catalogo-2027/Anthalis-Catalogo-Completo.xlsx` del espacio de trabajo. Integra los 21 productos anteriores y los 34 nuevos, con 13 categorías y doce fotos de entregas ya protegidas. La pestaña `Guia` incluye los rangos para copiar a Google.

## Google Sheets

Conservar las seis pestañas existentes: `negocio`, `portada`, `categorias`, `productos`, `informacion`, `preguntas`. Reemplazar sus valores desde A1, incluidos los encabezados. Limpiar los valores antiguos primero, sin eliminar las pestañas: así se conservan sus enlaces en `src/config/site.js`.

`momentos` ya está conectada mediante el gid `1515703698` en `sources.momentos`. Las siete pestañas públicas se verificaron con el cargador real: negocio (8), portada (16), categorias (13), productos (55), informacion (5), preguntas (5) y momentos (12). La hoja `Guia` no se conecta.

Los datos del catálogo usan `catalogo=2027`. `informacion` y `preguntas` conservan compatibilidad con sus encabezados anteriores sin ese marcador. Productos y categorías lo siguen requiriendo para no mezclar versiones. La caché v2 renueva estos datos al cargar esta actualización. Después, cada sección se renueva cada diez minutos y conserva su última versión válida o el respaldo local si falla Google.

## Productos y condiciones

- Los dos PG1 son distintos, confirmado por el usuario. Sus id son `princesa-pg1-40` y `princesa-pg1-50`; ambos conservan el código PG1. Sorpresa Premium no tiene código comercial en la fuente y ese campo queda vacío.
- Los 21 productos anteriores conservan sus precios, stock y favoritos, incluidas sus tres ofertas. De los 34 nuevos, solo PG1 de 50 rosas (S/160) y RG1 (S/150) tienen precio. Los otros 32 importes están vacíos, con `consultar_precio=SI` y `precio_tipo=PENDIENTE`. Los S/30 de PM4 corresponden al peluche, no al ramo completo.
- Para publicar un precio: completarlo, elegir `consultar_precio=NO` y `precio_tipo=CONFIRMADO`.
- Para aplicar una oferta: `en_oferta=SI` y `precio_oferta` positivo y menor que el precio normal confirmado. El precio normal se tacha; el subtotal y WhatsApp usan la oferta válida.
- Los productos anteriores conservan `disponible=SI`; los nuevos mantienen `PENDIENTE`, que permite preparar una consulta sin prometer stock.
- No hay columnas de orden para productos: A–Z es el orden predeterminado. Se mantiene `orden` para accesos de colecciones, preguntas frecuentes y fotos de entregas.
- Se conservaron los destacados y favoritos anteriores. Los seis destacados nuevos son una propuesta editable. Los nuevos tienen `mas_vendido=NO`, `en_oferta=NO` y `novedad=SI`. Favoritos abre el primer filtro con productos.
- `portada` también contiene los títulos y textos del buscador, favoritos y momentos.
- `flores_y_colores` separa flores con `|` y colores con comas: `Rosas: rosado | Lirios: blanco`. Cada flor tiene su color, independiente del envoltorio. Los follajes y la gypsophila de relleno no se usan como filtros.

## Imágenes

Los 34 productos nuevos se leen desde sus enlaces Cloudinary publicados. Se eliminaron sus copias de `public/media/catalogo-2027`. Las claves correspondientes en `src/config/image-manifest.json` también apuntan a Cloudinary, incluida la miniatura del menú. Los 21 productos anteriores y las fotos de momentos mantienen sus archivos locales porque la hoja todavía usa esas claves. El respaldo `src/config/catalog.json` contiene los 55 productos completos, con los mismos precios, ofertas y enlaces validados en Google.

El PG1 de 50 rosas usa provisionalmente la página de su captura porque su foto original no está en el ZIP. Sustituir ese archivo cuando se reciba. Las fotos de entregas mantienen las versiones con privacidad ya aplicada.

No se modificó Google Sheets ni se publicó la web durante esta carga. No se agregaron dependencias de producción ni gestión de pedidos en servidor.

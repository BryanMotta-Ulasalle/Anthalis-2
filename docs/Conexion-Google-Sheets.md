# Conexión Google Sheets de Anthalis

> Personalización de productos: los atributos originales admiten columnas
> opcionales de flores/cantidades, estilo, lazo, complementos y regalos.
> Consultar [Personaliza-tu-ramo.md](Personaliza-tu-ramo.md) para nombres, formatos
> y prioridad de los datos. No es necesario cambiar la estructura actual para
> conservar la compatibilidad.

> Actualización del 23/12/2026: el catálogo 2027 sustituye el respaldo inicial descrito abajo. Consultar [Catalogo-2027.md](Catalogo-2027.md) y la guía de la plantilla entregada para copiar las siete pestañas actuales. Las verificaciones de 21 productos al final de este documento son históricas.

Las seis secciones se leen de la publicación CSV facilitada por el usuario.

| Sección | gid |
| --- | --- |
| productos | 1717655261 |
| negocio | 650554189 |
| portada | 398955295 |
| categorias | 1813452948 |
| informacion | 1783912183 |
| preguntas | 681883873 |

La asignación está en src/config/site.js. Edita las celdas sin cambiar las cabeceras
ni las claves existentes. Las claves de imagen siguen usando los 21 archivos IA
locales. Se admiten enlaces de entrega públicos de Cloudinary para nuevas imágenes.

La web carga los datos al abrir, conserva una caché de 10 minutos y vuelve a
consultar mientras la pestaña está visible. La publicación de Google también puede
tardar en reflejar cambios. No se requiere reconstruir la web por editar celdas;
sí hace falta hacerlo si cambian estos enlaces o los archivos de imágenes locales.

Cada sección se valida por separado. Si falla una descarga o el CSV es inválido,
se conserva la última caché válida o el respaldo src/config/catalog.json.

WhatsApp comercial: 984 997 937, configurado en src/config/site.js. Los importes
sin confirmar aparecen Por cotizar. Para mostrar un precio, configura
precio_tipo=CONFIRMADO y consultar_precio=NO en la fila del producto. La
disponibilidad se mantiene según la hoja. Las antiguas respuestas sobre el
destino anterior se adaptan automáticamente al mostrarse en la web.

## Busca tu ramo perfecto

En `productos`, agrega una columna al final y escribe `flores_y_colores` en la fila 1. Usa texto normal en las filas de cada arreglo, por ejemplo `Rosas: rosado | Lirios: blanco`.

- Separa los tipos de flor con `|`. Si una flor tiene varios colores, sepáralos con comas, como `Rosas: blanco, rosado`.
- Si el color se coordina con el cliente, escribe solo la flor, como `Tulipanes`. El color corresponde a la flor, no al papel ni al lazo.
- Cada flor elegida tiene su propio selector de color preferido. Los colores de flores y envoltorio no excluyen productos. En «Ramos recomendados», los resultados llevan «Coincidencia exacta», «Búsqueda similar» o «Coincidencia mínima». Si ninguna flor coincide, se ofrecen alternativas identificadas como «Otra opción». Consulta [Buscador-de-ramos.md](Buscador-de-ramos.md).
- La columna es opcional. Con una celda vacía, los arreglos iniciales que conservan su foto y descripción usan una clasificación local. Completa la columna para que los arreglos nuevos o actualizados participen en el buscador.

La columna opcional `color_envoltorio` describe el envoltorio de referencia de la
foto. Por ejemplo: `negro` o `blanco, rosado`. Solo ayuda a priorizar preferencias;
dejarla vacía no elimina ramos de los resultados ni confirma colores disponibles.

## Orden de destacados en el catálogo

En `productos`, agrega la columna opcional `orden_destacados`. Escribe números
enteros del 1 al 9999: el menor aparece primero al elegir «Destacados», que es
el orden inicial. Puedes usar 1, 2, 3… en cada colección. Si miras «Todas», los
productos siguen agrupados por colección.

Los productos sin número válido aparecen después; entre ellos se priorizan los
marcados con `destacado=SI`. Los empates se resuelven por nombre. No se ocultan
productos por dejar la celda vacía. La hoja anterior funciona sin añadir la
columna. `orden` y `orden_favoritos` siguen sin controlar este listado.

El selector ofrece «Destacados», «Menor precio» y «Mayor precio». Se retiraron
las opciones de nombre, popularidad y fecha, y el campo de búsqueda situado
sobre los selectores. La búsqueda del menú y los filtros de flor y color se
conservan. `orden_destacados` no cambia el carrusel de portada, las imágenes de
las colecciones ni las pestañas de Ramos destacados.

## Descripción de cada colección

Al elegir una colección, el encabezado muestra «Colección Detalles», por ejemplo,
y su descripción propia. Al elegir «Todas», se muestra la presentación general.

En la pestaña `categorias`, puedes agregar una columna al final con la cabecera
`descripcion` (sin tilde). Escribe el texto de cada colección en su misma fila,
con un máximo de 300 caracteres. No cambies los IDs ni recrees la pestaña.

La columna es opcional: la hoja actual sigue funcionando sin ella. Si la celda
está vacía, la web utiliza el texto preparado para esa colección en
`src/config/collections.js`. El texto escrito en Google tiene prioridad.
Una colección nueva sin texto propio muestra la frase general del catálogo.
La caché puede tardar hasta diez minutos en renovarse, además de la demora de
publicación de Google. Esta actualización no modifica la hoja publicada.

Puedes incluir saltos de línea dentro de la celda para separar el lema y el
párrafo: la web los conserva. No incluyas el número de diseños ni «Colores
personalizables» en `descripcion`: esa línea se muestra automáticamente debajo.
El contador usa los productos visibles de la colección seleccionada, incluidas
sus variantes Premium fusionadas. Consulta [Etiquetas-y-colecciones.md](Etiquetas-y-colecciones.md)
para administrar Premium y Buchón desde la hoja.

## Verificación realizada

- Las seis publicaciones respondieron HTTP 200 y permiten lectura pública CORS.
- El cargador de la aplicación leyó negocio (8 filas), portada (8), categorias (6),
  productos (21), informacion (5) y preguntas (5) desde Google Sheets.
- Todas las categorías de los productos son válidas y las 21 claves de imagen
  conservan sus archivos WebP individuales.
- Suspiros 02 se recibió con consultar_precio=SI, según la edición de la hoja.
- Caché vigente verificada, ocho pruebas del proyecto aprobadas y build correcto.

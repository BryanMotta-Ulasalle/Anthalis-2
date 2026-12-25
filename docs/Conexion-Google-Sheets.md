# Conexión Google Sheets de Anthalis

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
- Cada flor elegida tiene su propio selector de color. «Cualquier color» solo exige que esa flor esté presente. El arreglo debe incluir todos los pares elegidos. Las sugerencias respetan los mismos pares e incluyen otras flores.
- La columna es opcional. Con una celda vacía, los arreglos iniciales que conservan su foto y descripción usan una clasificación local. Completa la columna para que los arreglos nuevos o actualizados participen en el buscador.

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

## Verificación realizada

- Las seis publicaciones respondieron HTTP 200 y permiten lectura pública CORS.
- El cargador de la aplicación leyó negocio (8 filas), portada (8), categorias (6),
  productos (21), informacion (5) y preguntas (5) desde Google Sheets.
- Todas las categorías de los productos son válidas y las 21 claves de imagen
  conservan sus archivos WebP individuales.
- Suspiros 02 se recibió con consultar_precio=SI, según la edición de la hoja.
- Caché vigente verificada, ocho pruebas del proyecto aprobadas y build correcto.

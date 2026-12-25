# Inicio y página de colecciones

## Accesos a las colecciones en el catálogo

Se mantienen el menú global y el filtro local. Desde 1100 px, las categorías se muestran en una única fila compacta; si crece la lista, la fila permite desplazamiento horizontal. El selector de orden queda debajo, a la derecha. En móvil y tableta, la fila se sustituye por el selector «Colección», junto al de «Ordenar». Se retiró el campo de búsqueda encima de estos selectores; la búsqueda del menú sigue disponible y muestra un resumen con «Quitar búsqueda» en sus resultados. Ambos accesos usan la misma selección y las mismas URLs del menú global. El orden inicial es «Destacados», configurable con `orden_destacados` en productos; también se puede ordenar por menor o mayor precio.

Revisión en navegador: selección móvil Suspiros + Mayor precio mostró 90, 89, 79 y 69 soles; el acceso a Face to face desde el menú actualizó el selector conservando el producto añadido al pedido. Selectores alineados en 390 y 320 px sin desbordamiento de página. En escritorio, todas las categorías visibles quedaron en una sola fila.

- `/`: portada, hornacinas, favoritos, momentos de clientes, cómo pedir, preguntas y esencia.
- `/colecciones`: catálogo completo con búsqueda, filtros y orden.
- `/colecciones?coleccion=suspiros`: enlace directo a una colección. El identificador procede de categorias en Google Sheets; el menú se actualiza con las categorías visibles.
- Menú: Inicio, Colecciones (desplegable con ver todas y cada colección), Cómo pedir y Contacto.
- Los enlaces de portada, favoritos, hornacinas y pedido vacío llevan al catálogo nuevo. Cómo pedir y Contacto llevan a sus secciones de inicio desde cualquier página.

Se usa el historial nativo del navegador y React, sin dependencias nuevas. El pedido y los campos del diálogo permanecen en App mientras se navega: cambiar de página, colección o usar atrás/adelante no los desmonta. Una recarga completa o una pestaña nueva inicia otro pedido; no hay persistencia nueva. Los filtros y las búsquedas locales del catálogo se reinician al salir de esa página.

El alojamiento debe servir index.html en rutas internas. netlify.toml ya incluye esa regla. No se publicó la web ni se cambió la hoja.

Revisión: 18 pruebas y compilación correctas; recorrido en navegador inicio → añadir Suspiros 01 → colección Suspiros → añadir Suspiros 02 → inicio → atrás/adelante. Se conservaron los dos arreglos y subtotal S/ 159. Menú móvil, cierre al seleccionar, cierre con Escape, enlaces a secciones, URL directa de Face to face y recarga de esa URL comprobados. Vista móvil de 390 px sin desbordamiento horizontal.


## Panel de noche

Cabecera móvil con menú a la izquierda, logo centrado y pedido a la derecha. Panel modal nativo a pantalla completa con búsqueda, accesos a catálogo y favoritos, colecciones desplegables y WhatsApp al pie. El panel tiene desplazamiento independiente, bloquea el fondo y conserva el foco con Tab/Shift+Tab; Escape cierra y devuelve el foco al control que lo abrió. Las colecciones se mantienen conectadas a la hoja. En escritorio, desplegable de dos columnas y una imagen existente del catálogo; la lupa abre el panel de búsqueda lateral.

La búsqueda del menú usa `/colecciones?buscar=texto`. Se recupera al abrir directamente la URL y se conserva en atrás/adelante. Se limita a 80 caracteres. No incorpora servicios, cuentas ni dependencias nuevas.

Verificación: 19 pruebas, compilación correcta y revisión visual en 390 y 320 px y escritorio. Se comprobó búsqueda de girasoles, filtro de colección, navegación al inicio con un producto en el pedido, acceso a ese pedido desde el panel, restauración del desplazamiento y cierre con Escape. Se verificó el recorrido circular del foco con Tab/Shift+Tab. WhatsApp solo se comprobó como enlace comercial; no se envió ningún mensaje.

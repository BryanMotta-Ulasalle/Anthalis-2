# Favoritos y ofertas

Sección antes del catálogo con tres filtros: Más vendidos, Novedades y En oferta. La selección es manual desde la pestaña `productos` de la hoja conectada. No se registran ventas ni se añaden servicios nuevos.

## Columnas nuevas

Añadir al final de productos, después de `precio_tipo`, conservando las columnas actuales. Si la hoja mantiene las trece columnas originales (A:M), usar:

| Celda | Encabezado | Valores |
| --- | --- | --- |
| N1 | mas_vendido | SI / NO |
| O1 | novedad | SI / NO |
| P1 | en_oferta | SI / NO |
| Q1 | precio_oferta | Número en soles, sin símbolo; vacío si no hay oferta |
| R1 | orden_favoritos | Entero positivo 1–9999; vacío para usar el orden del catálogo |

La web reconoce los encabezados por nombre; las letras sirven como guía si se conserva el orden original. No usar `em_oferta` ni añadir espacios a los nombres.

## Google Sheets

1. Abrir la hoja editable y entrar en productos.
2. Buscar precio_tipo. Añadir cinco columnas a la derecha si no hay espacio y escribir los encabezados de la tabla, uno en cada celda de la fila 1.
3. En el cuadro de rango situado arriba a la izquierda, escribir N2:P1000 y pulsar Enter (ajustar las letras si la hoja tiene otro orden).
4. Elegir Insertar → Menú desplegable. Crear exactamente las opciones SI y NO, sin tilde. Mantener selección única y pulsar Hecho.
5. Rellenar las filas de productos con NO como punto de partida y cambiar a SI los productos elegidos para cada filtro.
6. Para Q, usar Formato → Número → Número y escribir solo los importes. Para R, escribir 1, 2, 3…; no necesita desplegable.

Para hacer esto en Excel de escritorio: seleccionar las celdas de las tres columnas, sin encabezados; Datos → Validación de datos → Permitir: Lista; en Origen escribir SI,NO (o SI;NO según el separador de Excel); Aceptar.

La web lee Google Sheets publicado. Editar únicamente una copia descargada en Excel no cambia la web: los cambios deben estar también en la hoja conectada.

## Precio y reglas

Los selectores «Precio: de menor a mayor» y «Precio: de mayor a menor» están disponibles en Favoritos, el catálogo completo y las colecciones con varios productos. Cada selector conserva su propio estado; «Selección Anthalis» recupera el orden editorial. En la vista inicial de colecciones, se ordena por el precio mínimo confirmado de cada colección. Las ofertas activas se tienen en cuenta y los productos o colecciones por cotizar se mantienen al final en ambos sentidos. No requiere columnas adicionales en la hoja.

- `precio` sigue siendo el precio normal. Si en_oferta=SI y precio_oferta es mayor que cero y menor que precio, se aplica la rebaja.
- Solo se aplica con precio_tipo=CONFIRMADO y consultar_precio=NO. El precio normal se muestra tachado en las tarjetas del catálogo y favoritos.
- El precio efectivo también se usa en el pedido, mensaje de WhatsApp, orden de menor precio y resúmenes de colecciones.
- Oferta vacía, cero, inválida, igual o superior al precio normal: se conserva el precio normal y no se muestra etiqueta de oferta.
- en_oferta=NO: se ignora precio_oferta aunque tenga un importe guardado.
- Cada producto puede aparecer en varios filtros. visible=NO, disponible=NO o categoría oculta lo excluyen de Favoritos. PENDIENTE permite consulta y se indica disponibilidad por confirmar.
- orden_favoritos es independiente de orden y destacado. Si falta o es inválido se coloca después de los productos numerados y se usa orden como desempate.
- Todos los productos seleccionados se muestran; no hay límite fijo. Campos nuevos vacíos o ausentes no seleccionan productos. No se inventa una selección si un filtro está vacío.
- Los cambios pueden tardar diez minutos más la demora de publicación de Google. Se conserva el respaldo local anterior sin ofertas inventadas.

## Validación

Catorce pruebas aprobadas y compilación de producción correcta. Revisión en navegador de los estados vacíos con la hoja real y de tarjetas con datos de prueba locales: filtros, precio tachado, añadir al pedido, subtotal y mensaje con precio de oferta. Revisión móvil en 390 y 320 px sin desbordamiento horizontal. Los archivos temporales de prueba se retiraron; no se modificó la hoja ni se enviaron mensajes ni se publicó la web.

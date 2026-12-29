# Encuentra tu ramo ideal: preferencias flexibles

Desde el cambio solicitado el 28/12/2026, flores y colores ayudan a encontrar
opciones cercanas; los colores no funcionan como filtros excluyentes.

## Resultados

- Todos los resultados se reúnen en **Ramos recomendados**, sin separar
  coincidencias y sugerencias en secciones.
- **Coincidencia exacta:** incluye todas las flores y cumple los colores de flor
  y envoltorio que se hayan elegido. Colores desconocidos nunca se dan por
  coincidentes. «Cualquier color» y «A elección de Anthalis» no exigen un color.
- **Búsqueda similar:** incluye todas las flores, pero no se confirma alguno de
  los colores preferidos de flores o envoltorio.
- **Coincidencia mínima:** incluye al menos una flor, pero no todas. Si se
  eligieron tres y coinciden dos, sigue siendo parcial y muestra «2 de 3 flores
  elegidas» para evitar confundirla con una búsqueda de todas las flores.
- **Otra opción:** se utiliza únicamente si no hay ninguna coincidencia de
  flores. Se avisa que son alternativas, por adaptar si el negocio lo confirma.

El orden de las etiquetas es exacta → similar → mínima → otra opción. Dentro
de cada nivel se prioriza el número de flores coincidentes y después los colores
de flores y envoltorio. Los empates conservan el orden manual del catálogo.
En esta vista se ocultan la introducción general del catálogo y los selectores
de colección y ordenar. La vista normal de colecciones conserva sus controles.

Ejemplo: Anturios + Rosas puede recomendar Anturios + Gerberas como coincidencia
parcial. Un ramo con todas las flores pero distinto color aparece antes que uno
con una sola flor del color preferido. Un color desconocido no descarta el ramo.

Se conservan las restricciones de categoría y búsqueda de texto del catálogo.
No se recomiendan productos ocultos o con `disponible=NO`. `PENDIENTE` conserva la
consulta de disponibilidad. Si no existe ningún producto elegible, se muestra
el estado vacío: no se inventa un resultado ni disponibilidad.

## Envoltorio y flores

El formulario permite elegir los colores de cada flor, y negro, blanco, rosado,
rojo, beige o lila para el envoltorio. También admite «Cualquier color» o «A
elección de Anthalis». Son preferencias por coordinar según disponibilidad, no
una promesa de personalización. No se ha añadido el selector de tamaños.

Las preferencias viajan en la URL, se recuperan al compartir el enlace o volver
con el historial, y se conservan al cambiar colección o modificar las flores.
`envoltorio` es un parámetro independiente del color de las flores; los enlaces
anteriores siguen funcionando. El visitante puede revisar las preferencias en
el catálogo y detallarlas en «Colores y preferencias» del pedido.

## Datos de Google Sheets

- `flores_y_colores` mantiene su formato: `Rosas: rosado | Lirios: blanco`.
- `color_envoltorio` es una columna nueva **opcional** de `productos`. Ejemplos:
  `negro` y `blanco, rosado`. Separa varios colores con coma o `|`.
- Ambas describen el diseño de referencia; no confirman disponibilidad de otros
  colores. La ausencia de `color_envoltorio` es compatible con la hoja actual y
  con la caché existente.

## Diseña tu ramo

El bloque «¿Tienes un ramo en mente?» aparece sobre la lista de recomendaciones.
Su botón abre un diálogo con las preferencias de la búsqueda ya rellenadas y
editables. Permite añadir una idea, presupuesto orientativo opcional y fecha
deseada. El presupuesto lo escribe el visitante; no se sugieren tarifas,
rangos comerciales, medidas ni composiciones garantizadas.

La solicitud se revisa en pantalla antes de ofrecer el enlace al WhatsApp oficial.
El visitante la envía personalmente. No se registra un pedido ni se confirma
precio, fecha o disponibilidad automáticamente. Escape y el botón de cierre
devuelven el foco al disparador; el fondo queda bloqueado mientras está abierto.

El antiguo configurador de `bouquetConfig`, que conserva propuestas de medidas
y rangos, sigue desactivado. El nuevo bloque es una consulta de cotización sin
esos datos ilustrativos. La hoja publicada no se modifica.

## Personalizar este ramo

Las tarjetas del catálogo, recomendaciones y Ramos destacados incluyen un botón
«Personalizar este ramo» debajo de «Añadir al pedido». Abre el mismo diálogo de
cotización, mostrando foto, nombre y composición del producto original.
En recomendaciones también recupera las preferencias de la búsqueda.

Es obligatorio indicar qué cambios se desean. El mensaje distingue esta consulta
de un diseño desde cero e incluye nombre, código, ID y composición de referencia,
además de los cambios solicitados. No utiliza el precio del catálogo como precio
de la personalización. La disponibilidad y el importe se coordinan con Anthalis.

Personalizar no añade el ramo al pedido ni cambia sus cantidades. «Añadir al
pedido» mantiene el diseño original; «Diseña tu ramo» prepara una idea desde cero.
No se necesitan columnas nuevas en Google Sheets.

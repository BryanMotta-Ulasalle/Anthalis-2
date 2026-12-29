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

El bloque «¿Tienes un ramo en mente?» aparece después de los filtros y antes de
los ramos recomendados. También está disponible sin preferencias de búsqueda.
Su botón abre un formulario de cinco pasos con flores y colores recuperados del
buscador, editables y ampliables. Incluye cantidades opcionales, presupuesto,
estilo, envoltorio, lazo, complementos, regalos, imagen local y dedicatoria.
El presupuesto lo escribe el visitante o se deja por consultar; no se determina
talla ni precio del ramo. La carta A4 informa únicamente su adicional aprobado
de S/ 1.00. El flujo completo se documenta en `docs/Crea-tu-ramo.md`.

La solicitud se revisa en pantalla antes de ofrecer el enlace al WhatsApp oficial.
El visitante la envía personalmente. No se registra un pedido ni se confirma
precio, fecha o disponibilidad automáticamente. Escape y el botón de cierre
devuelven el foco al disparador; el fondo queda bloqueado mientras está abierto.

El antiguo configurador de `bouquetConfig`, que conserva propuestas de medidas
y rangos, sigue desactivado. El nuevo bloque es una consulta de cotización sin
esos datos ilustrativos. La hoja publicada no se modifica.

## Personalizar este ramo

Las tarjetas del catálogo, recomendaciones y Ramos destacados incluyen un botón
«Personalizar este ramo» debajo de «Añadir al pedido». Abre un diálogo independiente
de cotización, mostrando foto, nombre y composición del producto original.
La personalización parte de los atributos del producto; las preferencias de la
búsqueda no sustituyen las características originales.

El formulario empieza por un presupuesto libre y permite conservar o modificar
flores, estilo, envoltorio y lazo. Identifica complementos y regalos incluidos y
distingue mantener, modificar, retirar y añadir. Comparte los controles de imagen
y dedicatoria con Diseña tu ramo. El mensaje incluye nombre, código, ID, referencia
y cambios solicitados, después de un resumen editable. La disponibilidad y el
importe se coordinan con Anthalis.

Personalizar no añade el ramo al pedido ni cambia sus cantidades. «Añadir al
pedido» mantiene el diseño original; «Diseña tu ramo» prepara una idea desde cero.
Las columnas opcionales para completar los atributos originales se documentan
en [Personaliza-tu-ramo.md](Personaliza-tu-ramo.md). La hoja actual sigue siendo
compatible y los datos faltantes no se inventan.

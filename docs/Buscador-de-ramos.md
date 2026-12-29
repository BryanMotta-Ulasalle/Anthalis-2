# Encuentra tu ramo ideal: preferencias flexibles

Desde el cambio solicitado el 28/12/2026, flores y colores ayudan a encontrar
opciones cercanas; los colores no funcionan como filtros excluyentes.

## Resultados

- **Con todas tus flores:** contiene todos los tipos elegidos, aunque incorpore
  otras flores. Puede tener colores distintos o desconocidos.
- **Con algunas de tus flores:** comparte al menos un tipo de flor elegido.
- **Otras ideas para ti:** aparece únicamente si no hay ninguna coincidencia
  de flores. Se avisa que son alternativas sin coincidencia, por adaptar si el
  negocio confirma que es posible.

Con «Destacados», cada grupo se ordena por número de flores coincidentes, después
por coincidencias de color de cada flor, color general y envoltorio, en ese orden.
Los empates conservan el orden manual existente del catálogo. Al elegir menor o
mayor precio se respeta ese orden dentro de cada grupo.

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

Esta implementación no modifica la hoja publicada, el pedido ni el mensaje de
WhatsApp automáticamente. La selección final se coordina con el negocio.

# Personaliza tu ramo

Un único formulario dinámico para modificar cualquier producto del catálogo.
El botón sigue debajo de Añadir al pedido. La foto, nombre, código, ID y
descripción identifican el producto original, incluidos los dos modelos PG1.
Las preferencias del buscador no reemplazan los atributos del producto elegido.

## Flujo

1. Presupuesto libre en soles, sin intervalos, mínimos comerciales ni máximos
   comerciales. Se admite un monto positivo con hasta dos decimales o consultar
   opciones sin indicar monto. No se copia el precio del producto como presupuesto.
2. Flores: composición original conservada hasta activar Deseo modificar las
   flores. Se pueden cambiar colores, cantidades, añadir o retirar variedades.
   Mantener cantidad original y A elección de Anthalis son decisiones distintas,
   incluso cuando la cantidad original no está especificada. Las varas de lirio
   conservan su unidad, sin convertirlas automáticamente en flores.
3. Estilo, envoltorio y lazo: originales por defecto; sin A elección de Anthalis.
   Otro color abre texto libre. Redondo/Frontal tienen fotos referenciales.
4. Complementos y regalos: los incluidos muestran una etiqueta y las acciones
   Mantener/Modificar/Retirar. Los no registrados pueden añadirse mediante una
   casilla inicialmente desmarcada. La cinta permite cambiar color y solicitar
   cambiar su frase; la frase nueva se coordina en WhatsApp. Los regalos permiten
   cambiar presentación y modelo, por separado. No se suman otra vez como extras
   los elementos que se mantienen o modifican.
5. Otros cambios e imagen local: mismas condiciones de Diseña tu ramo. Se pide
   adjuntar el archivo directamente en WhatsApp; nunca se incluye una URL local.
6. Dedicatoria: tarjeta A7 de 45 palabras o carta A4 de 250, adicional S/ 1.00.
   Contador, bloqueo por límite y conservación del texto al cambiar de modalidad.

Solicitar cotización muestra un resumen editable. Cada sección permite modificar
sus datos y volver directamente al resumen. El mensaje distingue Mantener,
Modificar, Retirar y Añadir, identifica el original y pide confirmar la cotización.
No determina talla, volumen ni precio final; no añade productos al carrito.

El borrador se conserva al volver, alternar opciones y cerrar/reabrir el formulario
en la misma página. Recargar, cambiar de ruta o actualizar la ficha desde Sheets
inicia un nuevo borrador, para no cotizar sobre atributos antiguos.

## Atributos de Google Sheets

En la pestaña productos se conservan id, codigo, nombre, descripcion e imagen.
Las columnas existentes flores_y_colores y color_envoltorio siguen funcionando.
Estas columnas nuevas son **opcionales**; añadir únicamente las necesarias, con
sus nombres exactos, sin borrar ni renombrar las columnas existentes:

| Columna | Ejemplo / valores |
| --- | --- |
| flores_cantidades | Rosas: 20 unidades \| Lirios: 3 flores; también Lirios: 2 varas. Usa ? si la cantidad no está especificada. |
| estilo_ramo | redondo / frontal |
| color_lazo | blanco |
| cinta_incluida | SI / NO |
| cinta_color | rosado / blanco / negro / morado |
| cinta_frase | Texto de la frase original, si se conoce |
| corona_incluida | SI / NO |
| corona_color | dorado / plateado |
| mariposas_incluidas | SI / NO |
| mariposas_color | dorado / plateado |
| chocolates_incluidos | SI / NO |
| chocolates_presentacion | integrado / separado |
| chocolates_modelo | Modelo original, si se conoce |
| peluche_incluido | SI / NO |
| peluche_presentacion | integrado / separado |
| peluche_modelo | Modelo original, si se conoce |

Los atributos explícitos tienen prioridad. NO retira la inclusión registrada,
aunque la descripción antigua todavía mencione el complemento. Vacío permite
usar la descripción actual como respaldo. Las cantidades se extraen solo cuando
están escritas junto a una variedad; no se estiman por fotos, talla o precio.
Una cantidad ? explícita sustituye una cantidad anterior sin asignar otra.

Las flores/colores proceden de flores_y_colores, completando variedades que la
descripción menciona (incluidas minis o clavel chino). Los complementos y regalos
se reconocen por su registro explícito o mención en la descripción. No se infieren
sus colores, modelos o presentación a partir de la fotografía.

Si faltan datos, se muestra No especificado y se conserva el original. Para una
precarga completa, el negocio debe completar esos datos en la ficha. No rellenar
atributos desconocidos con estimaciones. Esta implementación no modifica Sheets.

## Revisión visual de la hoja: 29/12/2026

Se revisaron las fotografías de los 34 productos presentes en Google Sheets y
se completaron 106 celdas adicionales en las columnas de personalización. Se
conservaron las 24 columnas anteriores y todos los valores ya registrados.

- Color del envoltorio: registrado en los 34 productos. Se conservan colores
  observados como verde, gris y celeste, además de combinaciones de colores.
- Estilo: registrado en 32 productos. PI1 y RG5 quedan pendientes de confirmar.
- Color del lazo: registrado en 32 productos. PG1 de 50 rosas y RG1 quedan
  pendientes porque el lazo no se distingue en sus fotografías.
- PG1 de 40 rosas: corona y mariposas doradas. PG1 de 50 rosas: mariposas
  doradas, cinta blanca y frase visible en la referencia.
- PM4: peluche integrado, blanco con detalles rosados. D3: chocolate integrado;
  se conserva el modelo Milky de 20 g procedente de la descripción.

Los estilos y colores son referencias visuales revisables por el negocio. La
cabecera estilo_ramo tiene una nota con esta aclaración. No se estimaron nuevas
cantidades a partir de fotografías: se mantienen las cantidades documentadas
en 33 productos, que pueden ser parciales. PM1 sigue sin cantidades registradas.
Tras revisar los vacíos con el usuario, se completaron 164 indicadores de
inclusión con NO, tomando como referencia conjunta las fotos y descripciones
revisadas. Los cinco indicadores de cinta con frase, corona, mariposas,
chocolates y peluche quedan explícitos en los 34 productos, conservando los SI
anteriores. Esta clasificación del diseño de referencia es revisable por el
negocio y no constituye una confirmación comercial independiente.

Los campos dependientes quedan vacíos cuando no aplican: una corona con NO no
necesita color; unos chocolates con NO no necesitan presentación ni modelo.
No escribir NO, guiones ni No aplica en esos campos de detalle. Un dato
desconocido de un complemento con SI sigue pendiente de completar. La cinta
con frase es independiente del lazo normal del ramo.

La exportación final se validó con el lector real de la aplicación y todos los
productos generan una personalización válida. Google Sheets sigue siendo la
fuente editable; esta revisión no sustituye la confirmación comercial.

## Código y verificación

- productAttributes.js: resolución de la ficha base de todos los productos.
- personalizationModel.js: estado inicial, validación, resumen y mensaje.
- ProductCustomizer.jsx: formulario dinámico de seis pasos.
- QuoteFields.jsx: controles compartidos con Diseña tu ramo.
- quoteBudget.js: presupuesto sin rangos y formato exacto de los decimales.
- src/config/customizationFields.js: campos opcionales del CSV y validación.
- tests/personalization.test.js: todos los productos, cantidades/unidades,
  precedencia de Sheets, cuatro acciones de extras, modelos, presupuesto libre,
  dedicatoria, identificación y mensaje comercial.

El configurador antiguo con tallas/rangos permanece desactivado. Los precios y
subtotales del carrito mantienen su validación monetaria independiente.

# Diseña tu ramo

El bloque aparece después de los filtros del catálogo y antes de los ramos
recomendados. También está disponible al explorar el catálogo sin preferencias.
No requiere columnas nuevas de Google Sheets, servidor ni dependencias nuevas.

## Flujo vigente

Cinco pasos cortos y un resumen final:

1. **Flores y presupuesto.** Recupera tipos y colores elegidos en el buscador,
   incluidos los que no forman parte de las doce variedades base. Permite elegir
   varias flores, cambiar su color y pedir cantidades enteras opcionales. Otra
   flor se puede detallar ahora o por WhatsApp. Se puede delegar toda la
   composición o cada cantidad a Anthalis. Presupuesto aproximado positivo en
   soles, o consultar opciones y precios sin indicar un monto.
2. **Estilo y colores.** Redondo, Frontal o a elección de Anthalis. Envoltorio
   independiente del lazo, con muestras seleccionables. Otro color de envoltorio
   abre un campo de texto.
3. **Complementos.** Cinta, corona y mariposas desmarcadas inicialmente. Al
   activarlas aparecen sus colores. La frase de la cinta se coordina por WhatsApp.
   Chocolates y peluche son una sección aparte; al seleccionarlos se elige su
   presentación integrada o separada, con fotos referenciales.
4. **Tu idea.** Indicaciones y una imagen opcional JPG, PNG o WebP de hasta 10 MB.
   Se previsualiza con una URL local que se libera al sustituirla o desmontar el
   componente. No se sube a ningún servidor ni se incluye una URL local en el
   mensaje. Se recuerda adjuntar el archivo directamente en WhatsApp.
5. **Dedicatoria.** Sí/No; tarjeta A7 incluida (45 palabras) o carta A4 con costo
   adicional aprobado de S/ 1.00 (250 palabras). Contador en vivo, bloqueo por
   límite y cambio de tarjeta a carta conservando el texto. Al elegir No el texto
   queda conservado en el borrador pero no se envía.

Solicitar cotización muestra un resumen de todas las preferencias. Cada sección
permite modificarla y volver directamente al resumen con Actualizar resumen.
El cliente abre el WhatsApp comercial desde ese resumen; la web prepara el
mensaje y el cliente lo envía. Extras, cantidades, colores, modelos e integración
se confirman durante la cotización.

El estado se conserva al retroceder, modificar el resumen, alternar opciones y
cerrar/reabrir el formulario en la misma página. No se guarda en almacenamiento
persistente: recargar o cambiar la búsqueda empieza un nuevo borrador. Las
opciones desactivadas conservan sus valores para recuperarlos al reactivarlas,
pero se omiten del mensaje.

No determina talla, volumen, precio del ramo ni subtotal. El costo de la carta se
informa por separado; nunca se suma automáticamente al presupuesto. No añade
productos al pedido ni cambia cantidades del carrito.

## Código y fotografías

- src/features/bouquet/BouquetDesigner.jsx: formulario y resumen.
- designerModel.js: variedades, colores, estado inicial, validación y mensaje.
- designerReferences.js: referencias y créditos. Reutiliza fotografías del
  catálogo nuevo para cinta, corona, mariposas y regalos integrados. Los estilos
  y el peluche separado usan fotografías reales de Pexels (licencia Pexels).
  La caja de chocolates usa ChocolateBox.JPG de Vicki Nunn, en dominio público,
  desde Wikimedia Commons. Fuentes enlazadas en el formulario. No se generaron
  imágenes nuevas. Las referencias externas dependen de sus servidores.
- designer.css: adaptación móvil con colores y fuentes existentes.
- tests/designer.test.js: preferencias, validación, dedicatoria, extras y mensaje.

Para sustituir una referencia por una fotografía propia, cambiar src, alt,
source y credit de su entrada. Evitar fotos con datos privados legibles.
Las imágenes describen la presentación; no anuncian modelos disponibles.

Personalizar este ramo mantiene su formulario independiente con un producto de
referencia. El configurador antiguo BouquetBuilder sigue desactivado mediante
src/config/bouquet.js; sus tallas y rangos no se usan en el nuevo flujo.

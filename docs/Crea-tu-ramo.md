# Base de «Crea tu ramo»

La sección está temporalmente oculta por decisión del usuario. Su código y configuración se conservan. Para volver a mostrarla junto con su enlace del menú, cambiar `enabled: false` a `enabled: true` en `src/config/bouquet.js`.

Sección local del catálogo nuevo, accesible desde el menú y situada después del catálogo. Conserva React, Vite, las fuentes y el diseño de Anthalis. No requiere dependencias nuevas, backend ni cambios en Google Sheets. No almacena ni registra pedidos.

## Propuesta para conversar con Anthalis

La configuración está reunida en `src/config/bouquet.js`. Estos valores son ilustrativos, no tarifas aprobadas:

- Cuatro tamaños: S, M, L y XL, con anchos aproximados de 25, 35, 45 y 55 cm.
- Tres estilos: De temporada, Especial y De autor. No se prometen especies ni porcentajes de flores premium.
- Doce rangos de presupuesto, uno por combinación de tamaño y estilo.
- Ocho colores y tres paletas; selección de hasta cinco colores.
- Delivery o recojo por coordinar. Fecha deseada opcional, sin confirmar disponibilidad.
- Dedicatoria y preferencias. La foto de inspiración se adjunta manualmente en WhatsApp.

El resumen se actualiza al elegir opciones. Cambiar tamaño o estilo conserva el presupuesto si cabe en el nuevo rango; si no cabe, lo ajusta al límite más próximo. Los montos inválidos y las fechas pasadas impiden continuar. Revisar la propuesta muestra el mensaje antes de abrir WhatsApp; no envía mensajes automáticamente. Cambiar una opción vuelve a requerir revisión.

El ramo personalizado se consulta por separado del pedido de productos del catálogo. No modifica su contador ni su subtotal. Las selecciones duran mientras la página permanece abierta; no se guardan al recargar.

## Qué editar cuando el negocio responda

1. `sizes`: identificador estable, nombre, letra y ancho aproximado.
2. `categories`: identificador estable, nombre y descripción.
3. `ranges`: actualizar cada combinación con `[mínimo, máximo]` en soles. Si se añade un tamaño o estilo, añadir también sus rangos.
4. `colors`, `palettes` y `maxColors`: opciones disponibles. Cada color de paleta debe existir en `colors`.
5. `deliveryModes` y `conditions`: modalidades y condiciones comerciales aprobadas.
6. Mantener `status: 'propuesta'` hasta aprobar todas las opciones. Cambiar a `'confirmado'` retira el aviso de propuesta de la sección y del mensaje; la confirmación final por WhatsApp se mantiene.

Los nombres y medidas de los tamaños, rangos y estilos del configurador son independientes de las tallas y precios reales del catálogo. La hoja conserva su estructura actual.

## Preguntas para el negocio

- ¿Qué tamaños y medidas aproximadas pueden elaborar?
- ¿Qué incluye cada estilo y qué flores se pueden solicitar o sustituir?
- ¿Qué rango de presupuesto corresponde a cada combinación?
- ¿Qué colores y envolturas están disponibles? ¿Cuántos se pueden combinar?
- ¿Con cuánta anticipación debe solicitarse y qué fechas deben consultarse?
- ¿Cómo se coordinan recojo, zonas y costo de delivery?
- ¿Qué incluye el presupuesto y qué condiciones deben explicarse al cliente?

## Verificación de esta base

Diez pruebas aprobadas y compilación de producción correcta. Se revisó la sección en navegador en escritorio y en anchos de 390 y 320 px, sin desbordamiento horizontal en la sección. Se comprobó el menú móvil, el ajuste de rangos, una paleta, el bloqueo de presupuesto fuera de rango y la revisión del mensaje con dedicatoria y destino comercial. No se envió ningún mensaje ni se publicó la web.

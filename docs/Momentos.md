# Momentos que florecen

Galería de entregas reales ubicada en el inicio, después de Favoritos y antes de Cómo pedir. Conserva los colores y las tipografías de Anthalis.

## Presentación

- Escritorio: una fotografía principal y una composición de imágenes de apoyo.
- Móvil: fotos deslizables, flechas y contador de posición.
- Se muestran ocho fotos inicialmente. «Ver más momentos» permite ver las doce seleccionadas.
- Cada foto abre una vista ampliada con Anterior/Siguiente. También se puede cambiar con las flechas del teclado y cerrar con Escape. Al cerrar, el foco vuelve al botón de la fotografía.
- Las imágenes se cargan al acercarse a la vista. No hay reproducción automática.

## Fotografías y privacidad

Se seleccionaron doce fotos del ZIP entregado por el cliente. Las copias de la web tienen los rostros fuera del encuadre y las tarjetas o identificaciones visibles difuminadas. El recorte y el desenfoque están aplicados al archivo, también en la vista ampliada; no dependen de una capa visual que se pueda quitar. No se recrearon personas ni arreglos con IA.

Los originales de revisión están fuera de la carpeta pública del proyecto. En `public/media/momentos/` solo deben colocarse las versiones revisadas, recortadas y sin datos legibles. Las copias WebP no contienen metadatos EXIF. No se agregaron nombres, opiniones, fechas ni valoraciones inventadas.

## Cambiar la selección

1. Preparar primero la foto: sacar todos los rostros del encuadre o cubrirlos de forma irreversible y ocultar dedicatorias, nombres y otros datos visibles. Revisarla también ampliada.
2. Guardar únicamente la copia lista para la web en `public/media/momentos/`.
3. Editar `src/config/moments.json`. Cada registro contiene un `id` único, la ruta `src` que empieza por `/media/momentos/`, sus dimensiones `width` y `height`, y una descripción breve en `alt`.
4. Cambiar el orden de los registros para cambiar el orden de las fotos. La primera es la fotografía principal en escritorio.
5. Comprobar el resultado en escritorio, móvil y en la vista ampliada.

Esta sección no requiere columnas nuevas en Excel, servicios adicionales ni cambios en el sistema de pedidos. El contenido y el diseño se encuentran en `src/features/moments/`.

## Revisión realizada

Revisión visual en escritorio y anchos de 390 y 320 px; sin desbordamiento horizontal de la página. Comprobados el cambio de foto móvil, expansión de ocho a doce y regreso a ocho, apertura y cierre de la ampliación, navegación anterior/siguiente y por teclado, restauración del foco y del desplazamiento al cerrar. Sin avisos ni errores registrados en la consola durante la revisión.

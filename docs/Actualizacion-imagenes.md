# Actualización de imágenes

Se incorporaron 21 imágenes individuales recreadas con IA de 1254 × 1254 píxeles,
exportadas a WebP para la web. La portada «Nuestros trabajos» usa las imágenes, nombres y descripciones de los arreglos del catálogo. Muestra hasta seis productos visibles, con imagen y sin marcar como no disponibles. Si hay arreglos marcados con `destacado=SI`, usa esa selección. El carrusel abre en el primer arreglo y permite seguir en ambas direcciones al llegar a los extremos.
Las tarjetas, la foto central de la portada y las miniaturas del pedido usan encuadre completo. Las fotos laterales de la portada se muestran más pequeñas y suavemente difuminadas.

Las seis colecciones utilizan las nuevas imágenes individuales, incluida Suspiros.

Validación: compilación Vite correcta, ocho pruebas existentes aprobadas,
21 imágenes del catálogo válidas de 1254 × 1254 y portada de la misma resolución.
No se completó inspección visual en navegador: el control de Chrome se detuvo
porque no pudo identificar con seguridad la URL activa.

Los originales PNG de los 21 arreglos se conservan en la carpeta local
../anthalis-recursos/imagenes-ia/individuales, fuera del repositorio. El ZIP contiene los recursos
WebP y el código actualizado, además de dist listo para alojamiento estático.

# Catálogo General (`/catalogo`)

El catálogo general añade navegación visual en tres niveles (`Categorías principales → Subcategorías → Productos`) manteniendo compatibilidad total con `/colecciones`, el respaldo local y las hojas CSV actuales de Google Sheets.

## 1. Nueva pestaña opcional: `categorias_principales`

Mientras no se publique su `gid` en `src/config/site.js` (`sources.categorias_principales`), la web usa el respaldo local de `src/config/catalog.json` sin activar avisos de contenido guardado.

| Columna | Obligatoria | Valores / formato |
| --- | --- | --- |
| `id` | Sí | Slug único en minúsculas (`colecciones`, `regalos-y-ocasiones`, `eventos`, `tipos-de-arreglo`). |
| `nombre` | Sí | Nombre visible en la tarjeta principal (máx. 100 caracteres). |
| `imagen` | No | Clave de imagen local o URL HTTPS pública de Cloudinary. Si queda vacía, usa la imagen de su primera subcategoría pública. |
| `orden` | Sí | Entero `0–9999` para ordenar las tarjetas. |
| `activo` (alias `visible`) | Sí | `SI` o `NO`. Se acepta cualquiera de los dos nombres de columna en CSV. |
| `catalogo` | Sí | Debe ser `2027`. |

Para conectarla en el futuro, publica la pestaña en CSV y coloca su URL en `sources.categorias_principales` dentro de `src/config/site.js`.

## 2. Nuevas columnas opcionales en `categorias` (subcategorías)

| Columna | Por defecto | Descripción |
| --- | --- | --- |
| `categoria_padre` | `colecciones` | ID de la categoría principal en `categorias_principales`. |
| `imagen` | `""` | Clave local o URL HTTPS pública de Cloudinary. Si queda vacía, toma la foto del primer producto disponible en la subcategoría. |

## 3. Nuevas columnas opcionales en `productos`

| Columna | Por defecto | Descripción |
| --- | --- | --- |
| `subcategorias` | `[canonicalCollection(categoria)]` | Lista de IDs de subcategoría separados por `|` o `,` (relación M:N). Los IDs inactivos o eliminados se ignoran automáticamente. |
| `tipo_producto` | `ramo` | `ramo` (alias `bouquet`), `centro_de_mesa`, `box`, `canasta` u `otra_base`. |

### Comportamiento del botón de personalización según `tipo_producto`

- `ramo` / `bouquet`: **Personalizar este ramo** → abre el asistente `ProductCustomizer`.
- `centro_de_mesa`: **Personalizar este centro de mesa** → abre WhatsApp directo con nombre, código (`o Ref.: <id>`) y URL del producto.
- `box`, `canasta` u `otra_base`: **Personalizar este arreglo** → abre WhatsApp directo con el mismo formato.

## 4. Visibilidad estricta en `/catalogo`

- Una **subcategoría** es pública solo si está activa (`visible === 'SI'`) y tiene al menos 1 producto con `visible === 'SI'` y `disponible === 'SI'`.
- Una **categoría principal** es pública solo si está activa (`activo === 'SI'`) y tiene al menos 1 subcategoría pública.
- Los productos nunca se duplican en `/catalogo?todos=1` aunque pertenezcan a varias subcategorías.

## 5. Rutas disponibles

- `/catalogo`: categorías principales + acceso «Ver todos los productos».
- `/catalogo?categoria=<catId>`: subcategorías de esa categoría principal.
- `/catalogo?categoria=<catId>&subcategoria=<subId>` (o `/catalogo?subcategoria=<subId>`): productos con `PriceSort`.
- `/catalogo?producto=<prodId>`: ficha individual del producto seleccionado.
- `/catalogo?todos=1`: todos los productos visibles sin duplicados.
- Se conservan intactas `/colecciones`, `/colecciones?coleccion=<id>`, `?buscar=` y `#filtros-ramos`.

## 6. Pestaña `carrusel` («Nuestros trabajos» en inicio)

Permite administrar hasta **6 tarjetas** de la portada independientemente del catálogo:

| Columna | Obligatoria | Descripción |
| --- | --- | --- |
| `id` | Sí | Slug único de la tarjeta (`bodas`, `ramo-destacado`, `centros-de-mesa`, `ceremonias-religiosas`, `arreglo-destacado`, `baby-shower`). |
| `producto_id` | No | ID de producto (desplegable desde `productos`). Hereda automáticamente nombre, descripción, foto y enlace `/catalogo?producto=<id>`. |
| `subcategoria_id` | No | ID de subcategoría (desplegable desde `categorias`). Enlaza automáticamente a `/catalogo?categoria=<padre>&subcategoria=<id>`. |
| `titulo` | No | Sobrescribe el título solo en el carrusel sin modificar `productos` ni `categorias`. |
| `descripcion` | No | Sobrescribe la descripción solo en el carrusel. |
| `imagen` | No | Clave local o URL HTTPS pública de Cloudinary exclusiva para el carrusel. |
| `enlace` | No | Enlace interno opcional (debe iniciar con `/`) que sobrescribe el enlace automático. |
| `orden` | Sí | Orden de aparición (`1–9999`). |
| `activo` (alias `visible`) | Sí | `SI` o `NO`. Se muestran como máximo 6 tarjetas activas con fotografía válida. |
| `catalogo` | Sí | Debe ser `2027`. |


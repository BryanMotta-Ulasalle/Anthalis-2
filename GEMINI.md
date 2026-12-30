# Anthalis — Contexto técnico e instrucciones

Catálogo digital estático (sin backend) para **Florería Anthalis** (Arequipa, Perú). El objetivo de la web es presentar arreglos y cerrar pedidos/cotizaciones mediante mensajes prellenados hacia WhatsApp (`https://wa.me/51984997937`).

Documentos complementarios en el repositorio: `AGENTS.md` (regla de Conventional Commits), `PRODUCT.md` (alcance y restricciones de negocio), `DESIGN.md` (sistema visual *"Sillar de noche"*) y `docs/` (`Catalogo-2027.md`, `Conexion-Google-Sheets.md`, entre otros).

## Stack y comandos

- **Runtime / Build:** React 19.2 (`react`, `react-dom`) + Vite 7.3 (`type: "module"`, JSX automático) + Node 22.
- **Estilos y tipografía:** Tailwind CSS v4 (`@tailwindcss/vite`) + CSS propio con variables de tema en `src/styles/index.css` y hojas por feature. Fuentes locales vía `@fontsource`: `Marcellus`, `Pinyon Script` y `Hanken Grotesk Variable`.
- **Dependencias mínimas:** Sin router externo, sin librería de estado global ni cliente HTTP (usa History API, hooks nativos y `fetch`).
- **Tests y despliegue:** Runner nativo `node --test tests/*.test.js` (`npm test`). Despliegue SPA estático en Netlify (`netlify.toml`, `publish = "dist"`).
- **Comandos:** `npm run dev`, `npm test`, `npm run build`, `npm run preview`.

## Datos y Google Sheets (solo lectura)

- **No hay escritura a Google Sheets ni backend.** El negocio edita la hoja directamente; la web solo consume sus pestañas publicadas como CSV.
- `src/config/site.js`: URL pública base, `sources` con los `gid` de las **7 pestañas** (`negocio`, `portada`, `categorias`, `productos`, `informacion`, `preguntas`, `momentos`), `refreshMs` (10 min), `timeoutMs` (8 s), `businessWhatsApp` y `mapsUrl`.
- `src/utils/content.js` + `src/config/customizationFields.js`:
  - `parseCsv` y `parseSection`: parsean CSV con validación de cabeceras obligatorias y opcionales.
  - `validateSection`: exige `catalogo === '2027'` (excepto `informacion` y `preguntas`, que mantienen compatibilidad si omiten la columna), valida IDs, precios, disponibilidad (`SI`/`NO`/`PENDIENTE`), enlaces y campos opcionales de personalización/etiquetas.
  - `loadSection`: caché independiente por sección en `localStorage` (`anthalis:catalogo-2027:v2:<section>:<url>`) y `fetch` con timeout vía `AbortController`. Si falla una pestaña, conserva caché válida o respaldo local.
- `src/hooks/useContent.js`: inicializa con el respaldo local (`src/config/data.js` → `src/config/catalog.json`), refresca en paralelo mientras la pestaña está visible y expone `stale` por sección.
- **Imágenes:** `imageFor` (`src/config/data.js` + `src/utils/imageSource.js` + `src/config/image-manifest.json`) resuelve URLs HTTPS públicas de Cloudinary o archivos locales en `public/media/*.webp`.
- **Salida comercial (WhatsApp):** `src/features/order/order.js` (`buildMessage`, `orderLink`), `src/features/bouquet/designerModel.js` y `src/features/bouquet/personalizationModel.js` arman los mensajes y abren `wa.me` sin persistir pedidos en servidor.

## Arquitectura, estado y componentes

Sin store global: `src/App.jsx` centraliza y reparte estado mediante custom hooks:

- `src/hooks/useNavigation.js` + `src/utils/navigation.js`: router con History API para `/` y `/colecciones` (query params `coleccion`, `buscar`, `flor`, `color`, `envoltorio` y hash `#filtros-ramos`).
- `src/hooks/useContent.js`: datos validados de las 7 pestañas.
- `src/features/catalog/catalogModel.js`: `prepareCatalog` filtra visibles, fusiona subcategorías legacy `*-premium` (`princesa-premium`, `reyna-premium`, `sorpresa-premium`) y asigna etiquetas `Premium`, `Buchón` o `Clásica`.
- `src/hooks/useOrder.js`: cantidades en memoria (0–99), `items` derivados, aviso accesible y subtotal.

Estructura de `src/`:

- `src/pages/`: `Home.jsx` y `Collections.jsx`.
- `src/layout/`: `Header.jsx`, `Footer.jsx`, `navigation.css`.
- `src/components/`: primitivos compartidos (`Icon.jsx`, `ProductImage.jsx`, `ProductLabels.jsx`, `ProductPrice.jsx`, `PriceSort.jsx`).
- `src/features/`:
  - `catalog/`: `Catalog.jsx`, `Facade.jsx`, `Favorites.jsx`, `catalogModel.js`, `favorites.js`, `summary.js`.
  - `bouquet-search/`: `BouquetSearch.jsx` y `flowerFilters.js` (filtros y ranking por flor/color/envoltorio).
  - `bouquet/`: `CustomBouquet.jsx`, `BouquetDesigner.jsx` y `ProductCustomizer.jsx` (flujos `<dialog>` multipaso con `QuoteFields.jsx` y modelos puros `designerModel.js`, `personalizationModel.js`, `quoteBudget.js`, `productAttributes.js`). *Nota:* `BouquetBuilder.jsx` está desactivado mediante `bouquetConfig.enabled = false` en `src/config/bouquet.js`.
  - `order/`: `OrderDialog.jsx` (`<dialog>` nativo) y `order.js`.
  - `featured/`: `FeaturedWorks.jsx`.
  - `moments/`: `Moments.jsx`.
- `src/utils/`: utilidades puras (`content.js`, `imageSource.js`, `navigation.js`, `presentation.js`, `pricing.js`).
- `tests/`: pruebas unitarias sobre modelos puros `.js` (no hay tests de render React).

## Invariantes para próximos cambios

1. **Compatibilidad con Google Sheets:** no renombrar ni eliminar cabeceras o claves existentes. Cualquier columna nueva debe ser opcional con valor por defecto en `src/utils/content.js` (o `src/config/customizationFields.js`).
2. **Precios y honestidad comercial:** mostrar precio solo si `precio_tipo === 'CONFIRMADO'` y `consultar_precio === 'NO'` (usar `requiresQuote` en `src/utils/presentation.js` y `salePriceCents`/`hasOffer` en `src/utils/pricing.js`). No inventar precios, stock, horarios, reseñas ni datos no confirmados.
3. **Separación de lógica y vista:** mantener cálculos, filtros, normalización y mensajes de WhatsApp en módulos `.js` puros y cubrirlos con `tests/*.test.js`.
4. **Identidad y accesibilidad:** respetar el sistema visual de `DESIGN.md`, objetivos táctiles mínimos de 44 px, `<dialog>` nativos, anuncios `role="status"` y `prefers-reduced-motion`.
5. **Verificación antes de cerrar:** ejecutar `npm test` y `npm run build` tras cambios de código. Al finalizar, incluir un mensaje de commit Conventional Commits en español y recordar hacer commit/push (según `AGENTS.md`).

import {imageFor} from '../../config/data.js'
import {generalCatalogUrl, productUrl} from '../../utils/navigation.js'
import {canonicalCollection} from '../catalog/catalogModel.js'
import {bySelection} from '../catalog/summary.js'

const MAX_SLIDES = 6
const isActive = row => Boolean(row) && String(row.activo || row.visible || '').trim().toUpperCase() === 'SI'
const validInternalHref = value => /^\/(?!\/)/.test(String(value ?? '').trim())
const defaultHasImage = key => Boolean(String(key ?? '').trim()) && imageFor(key) !== '/media/pendiente.svg'

export function prepareFeaturedSlides(carouselRows = [], {
  products = [],
  categories = [],
  subcategories = [],
  hasImage = defaultHasImage,
} = {}) {
  const productById = new Map(products.map(product => [product.id, product]))
  const publicSubById = new Map(subcategories.map(sub => [sub.id, sub]))
  const categoryById = new Map(categories.map(category => [category.id, category]))

  const activeRows = (carouselRows ?? [])
    .filter(isActive)
    .sort((a, b) => Number(a.orden) - Number(b.orden))

  const configured = []
  for (const row of activeRows) {
    const productId = String(row.producto_id ?? '').trim()
    const rawProduct = productId ? productById.get(productId) : null
    const linkedProduct = rawProduct && rawProduct.disponible !== 'NO' ? rawProduct : null

    const rawSubId = String(row.subcategoria_id ?? '').trim()
    const canonicalSubId = rawSubId ? canonicalCollection(rawSubId) : ''
    const linkedSub = canonicalSubId ? (publicSubById.get(canonicalSubId) || categoryById.get(canonicalSubId) || null) : null

    const title = String(row.titulo ?? '').trim() || linkedProduct?.nombre || linkedSub?.nombre || ''
    const description = String(row.descripcion ?? '').trim() || linkedProduct?.descripcion || String(linkedSub?.descripcion ?? '').trim()
    const image = String(row.imagen ?? '').trim() || linkedProduct?.imagen || linkedSub?.imagen || ''

    if (!title || !image || !hasImage(image)) continue

    const customHref = String(row.enlace ?? '').trim()
    const href = validInternalHref(customHref)
      ? customHref
      : linkedProduct
        ? productUrl(linkedProduct.id)
        : linkedSub
          ? generalCatalogUrl({category: linkedSub.categoria_padre || 'colecciones', subcategory: linkedSub.id})
          : canonicalSubId
            ? generalCatalogUrl({subcategory: canonicalSubId})
            : generalCatalogUrl()

    configured.push({
      id: row.id,
      title,
      description,
      image,
      href,
      linkLabel: 'Ver en el catálogo',
    })
    if (configured.length >= MAX_SLIDES) break
  }

  if (configured.length > 0) return configured

  // Respaldo automático si el carrusel aún no tiene tarjetas activas con imagen.
  const illustrated = products
    .filter(product => product.disponible !== 'NO' && hasImage(product.imagen))
    .sort(bySelection)
  const featured = illustrated.filter(product => product.destacado === 'SI')
  const fallbackProducts = (featured.length ? featured : illustrated).slice(0, MAX_SLIDES)
  const lead = fallbackProducts.findIndex(product => product.id === 'abrazos-de-flor-01')
  const leadPosition = fallbackProducts.length > 2 ? 1 : 0
  if (lead >= 0 && lead !== leadPosition) {
    const [product] = fallbackProducts.splice(lead, 1)
    fallbackProducts.splice(leadPosition, 0, product)
  }
  return fallbackProducts.map(product => ({
    id: product.id,
    title: product.nombre,
    description: product.descripcion,
    image: product.imagen,
    href: productUrl(product.id),
    linkLabel: 'Ver en el catálogo',
  }))
}

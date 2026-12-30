// Compatibilidad con las categorías anteriores de la hoja y sus enlaces.
const mergedCollections = {
  'princesa-premium': 'princesa',
  'reyna-premium': 'reyna',
  'sorpresa-premium': 'detalles',
}
const defaultMainCategories = [
  { id: 'colecciones', nombre: 'Colecciones', imagen: '', orden: '1', activo: 'SI', catalogo: '2027' },
  { id: 'regalos-y-ocasiones', nombre: 'Regalos y ocasiones', imagen: '', orden: '2', activo: 'SI', catalogo: '2027' },
  { id: 'eventos', nombre: 'Eventos', imagen: '', orden: '3', activo: 'SI', catalogo: '2027' },
  { id: 'tipos-de-arreglo', nombre: 'Tipos de arreglo', imagen: '', orden: '4', activo: 'SI', catalogo: '2027' },
]
const validProductTypes = new Set(['ramo', 'centro_de_mesa', 'box', 'canasta', 'otra_base'])
const isActive = row => Boolean(row) && String(row.activo || row.visible || '').trim().toUpperCase() === 'SI'
const byOrderNum = (a, b) => Number(a.orden) - Number(b.orden)

export const canonicalCollection = id => Object.hasOwn(mergedCollections, id) ? mergedCollections[id] : id

export function normalizeProductType(value) {
  const raw = String(value ?? '').trim().toLowerCase()
  if (!raw || raw === 'bouquet') return 'ramo'
  return validProductTypes.has(raw) ? raw : 'ramo'
}

export function productInSubcategory(product, subcategoryId) {
  const target = canonicalCollection(subcategoryId)
  return Array.isArray(product?.subcategorias)
    ? product.subcategorias.includes(target)
    : canonicalCollection(product?.categoria) === target
}

export function subcategoriesForCategory(subcategories, categoryId) {
  return subcategories.filter(sub => (sub.categoria_padre || 'colecciones') === categoryId).sort(byOrderNum)
}

export function productsForSubcategory(products, subcategoryId) {
  const seen = new Set()
  return products.filter(product => {
    if (seen.has(product.id) || !productInSubcategory(product, subcategoryId)) return false
    seen.add(product.id)
    return true
  })
}

function flag(value, fallback) {
  return value === 'SI' || value === 'NO' ? value : fallback ? 'SI' : 'NO'
}

export function productLabels(product) {
  const labels = []
  if (flag(product.premium, Object.hasOwn(mergedCollections, product.categoria)) === 'SI') labels.push({id:'premium',name:'Premium'})
  if (flag(product.buchon, /\bbuch[oó]n\b/i.test(product.descripcion ?? '')) === 'SI') labels.push({id:'buchon',name:'Buchón'})
  return labels.length ? labels : [{id:'clasica',name:'Clásica'}]
}

function rawSubcategoryTokens(product) {
  if (Array.isArray(product.subcategorias)) {
    return product.subcategorias.map(id => String(id ?? '').trim()).filter(Boolean)
  }
  const text = String(product.subcategorias ?? '').trim()
  if (text) return text.split(/[|,]/).map(id => id.trim()).filter(Boolean)
  return product.categoria ? [String(product.categoria).trim()] : []
}

export function prepareCatalog(mainCategoriesOrSubcategories, subcategoriesOrProducts, maybeProducts) {
  const mainCategoryRows = maybeProducts === undefined ? defaultMainCategories : (mainCategoriesOrSubcategories ?? [])
  const subcategoryRows = maybeProducts === undefined ? (mainCategoriesOrSubcategories ?? []) : (subcategoriesOrProducts ?? [])
  const productRows = maybeProducts === undefined ? (subcategoriesOrProducts ?? []) : (maybeProducts ?? [])

  const rawActiveSubIds = new Set(subcategoryRows.filter(isActive).map(category => category.id))
  const categories = subcategoryRows
    .filter(category => rawActiveSubIds.has(category.id) && canonicalCollection(category.id) === category.id)
    .map(category => ({
      ...category,
      categoria_padre: String(category.categoria_padre ?? '').trim() || 'colecciones',
      imagen: String(category.imagen ?? '').trim(),
    }))
    .sort(byOrderNum)
  const canonicalActiveSubIds = new Set(categories.map(category => category.id))

  const seenProductIds = new Set()
  const products = []
  for (const product of productRows) {
    if (!isActive(product) || seenProductIds.has(product.id)) continue
    const tokens = rawSubcategoryTokens(product)
    const subIds = [...new Set(
      tokens
        .filter(id => rawActiveSubIds.has(id) && canonicalActiveSubIds.has(canonicalCollection(id)))
        .map(canonicalCollection),
    )]
    if (!subIds.length) continue
    seenProductIds.add(product.id)
    const baseCategory = canonicalCollection(product.categoria)
    products.push({
      ...product,
      premium: flag(product.premium, Object.hasOwn(mergedCollections, product.categoria)),
      buchon: flag(product.buchon, /\bbuch[oó]n\b/i.test(product.descripcion ?? '')),
      categoria: subIds.includes(baseCategory) ? baseCategory : subIds[0],
      subcategorias: subIds,
      tipo_producto: normalizeProductType(product.tipo_producto),
    })
  }

  const activeMains = mainCategoryRows.filter(isActive).sort(byOrderNum)
  const activeMainIds = new Set(activeMains.map(main => main.id))

  const subcategories = categories
    .filter(sub => activeMainIds.has(sub.categoria_padre))
    .map(sub => {
      const availableInSub = products.filter(product => product.disponible === 'SI' && product.subcategorias.includes(sub.id))
      if (!availableInSub.length) return null
      return {
        ...sub,
        imagen: sub.imagen || availableInSub[0].imagen || '',
      }
    })
    .filter(Boolean)
    .sort(byOrderNum)

  const mainCategories = activeMains
    .map(main => {
      const childSubs = subcategories.filter(sub => sub.categoria_padre === main.id)
      if (!childSubs.length) return null
      return {
        ...main,
        imagen: String(main.imagen ?? '').trim() || childSubs[0].imagen || '',
      }
    })
    .filter(Boolean)
    .sort(byOrderNum)

  return { mainCategories, subcategories, categories, products }
}

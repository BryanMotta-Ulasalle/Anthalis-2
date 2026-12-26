// Compatibilidad con las categorías anteriores de la hoja y sus enlaces.
const mergedCollections = {
  'princesa-premium': 'princesa',
  'reyna-premium': 'reyna',
  'sorpresa-premium': 'detalles',
}
export const canonicalCollection = id => Object.hasOwn(mergedCollections, id) ? mergedCollections[id] : id

function flag(value, fallback) {
  return value === 'SI' || value === 'NO' ? value : fallback ? 'SI' : 'NO'
}

export function productLabels(product) {
  const labels = []
  if (flag(product.premium, Object.hasOwn(mergedCollections, product.categoria)) === 'SI') labels.push({id:'premium',name:'Premium'})
  if (flag(product.buchon, /\bbuch[oó]n\b/i.test(product.descripcion ?? '')) === 'SI') labels.push({id:'buchon',name:'Buchón'})
  return labels.length ? labels : [{id:'clasica',name:'Clásica'}]
}

export function prepareCatalog(categoryRows, productRows) {
  const visible = new Set(categoryRows.filter(category => category.visible === 'SI').map(category => category.id))
  const categories = categoryRows.filter(category => visible.has(category.id) && canonicalCollection(category.id) === category.id)
    .sort((a,b) => Number(a.orden) - Number(b.orden))
  const products = productRows.filter(product => product.visible === 'SI' && visible.has(product.categoria) && visible.has(canonicalCollection(product.categoria)))
    .map(product => ({...product,
      premium: flag(product.premium, Object.hasOwn(mergedCollections, product.categoria)),
      buchon: flag(product.buchon, /\bbuch[oó]n\b/i.test(product.descripcion ?? '')),
      categoria: canonicalCollection(product.categoria),
    }))
  return {categories,products}
}

import {salePriceCents} from '../../utils/pricing.js'
import {money} from '../../utils/content.js'
import {requiresQuote} from '../../utils/presentation.js'
import {productInSubcategory} from './catalogModel.js'

export const byName = (a,b) => new Intl.Collator('es',{sensitivity:'base',numeric:true}).compare(a.nombre,b.nombre) || String(a.id).localeCompare(String(b.id))
// Conservado para el arreglo principal de cada colección, no para el orden del listado.
export const byOrder = byName
export const bySelection = (a,b) => Number(b.destacado==='SI') - Number(a.destacado==='SI') || byName(a,b)
const featuredRank = product => /^[1-9]\d{0,3}$/.test(String(product.orden_destacados ?? '').trim()) ? Number(product.orden_destacados) : Infinity
// El orden manual del catálogo es independiente de portada y favoritos.
export const byFeatured = (a,b) => (featuredRank(a) - featuredRank(b)) || bySelection(a,b)
export function addedDate(p) {
  const value=String(p.fecha_ingreso ?? '')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return 0
  const date=Date.parse(value+'T00:00:00Z')
  return Number.isFinite(date) && new Date(date).toISOString().slice(0,10)===value ? date : 0
}
export const byPopularity=(a,b)=>Number(b.mas_vendido==='SI')-Number(a.mas_vendido==='SI') || byName(a,b)
export const byLatest=(a,b)=>addedDate(b)-addedDate(a) || Number(b.novedad==='SI')-Number(a.novedad==='SI') || byName(a,b)
const priceKey = p => requiresQuote(p) ? Infinity : salePriceCents(p)
export const byPrice = (a,b) => { const x = priceKey(a), y = priceKey(b); return x === y ? byName(a,b) : x < y ? -1 : 1 }
export const byPriceDesc = (a,b) => {
  if (requiresQuote(a) || requiresQuote(b)) return Number(requiresQuote(a))-Number(requiresQuote(b)) || byName(a,b)
  return salePriceCents(b)-salePriceCents(a) || byName(a,b)
}
export const priceComparator = sort => ({precio:byPrice,'precio-desc':byPriceDesc,destacados:byFeatured,popularidad:byPopularity,ultimas:byLatest}[sort] || byFeatured)
export function collectionComparator(sort) {
  return (a,b)=>{
    const x={...a.c,mas_vendido:a.items.some(p=>p.mas_vendido==='SI')?'SI':'NO',novedad:a.items.some(p=>p.novedad==='SI')?'SI':'NO',fecha_ingreso:[...a.items].sort(byLatest)[0]?.fecha_ingreso}
    const y={...b.c,mas_vendido:b.items.some(p=>p.mas_vendido==='SI')?'SI':'NO',novedad:b.items.some(p=>p.novedad==='SI')?'SI':'NO',fecha_ingreso:[...b.items].sort(byLatest)[0]?.fecha_ingreso}
    if (sort==='precio' || sort==='precio-desc') {
      if (a.fromCents===null || b.fromCents===null) return Number(a.fromCents===null)-Number(b.fromCents===null) || byName(x,y)
      return (sort==='precio'?a.fromCents-b.fromCents:b.fromCents-a.fromCents) || byName(x,y)
    }
    return priceComparator(sort)(x,y)
  }
}

export const priceLabel = p => requiresQuote(p) ? 'Por cotizar' : money(salePriceCents(p))
export const stockLabel = p => p.disponible === 'NO' ? 'No disponible' : p.disponible === 'PENDIENTE' ? 'Disponibilidad por confirmar' : 'Disponible'

// Resumen de una colección: arreglo principal, tallas, precio desde y unidades en el pedido.
export function summarize(category, products, quantities) {
  const items = products.filter(p => productInSubcategory(p, category.id)).sort(bySelection)
  const priced = items.filter(p => !requiresQuote(p)).map(p => salePriceCents(p))
  const tallas = [...new Set(items.map(p => p.talla).filter(Boolean))]
  return {
    items,
    lead: items[0],
    tallas,
    fromCents: priced.length ? Math.min(...priced) : null,
    from: priced.length ? (items.length > 1 ? 'Desde ' : '') + money(Math.min(...priced)) : 'Por cotizar',
    inOrder: items.reduce((sum, p) => sum + (quantities[p.id] || 0), 0),
  }
}

import {byName} from './summary.js'
import {hasOffer} from '../../utils/pricing.js'

export const favoriteFilters = [
  {id:'mas_vendido',label:'Más vendidos'},
  {id:'novedad',label:'Novedades'},
  {id:'en_oferta',label:'En oferta'},
]
export function favoriteProducts(products, filter) {
  return products.filter(p=>p.visible==='SI' && p.disponible!=='NO' && (filter==='en_oferta' ? hasOffer(p) : p[filter]==='SI'))
    .sort(byName)
}

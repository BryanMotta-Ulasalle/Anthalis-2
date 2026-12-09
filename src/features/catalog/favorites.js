import {hasOffer} from '../../utils/pricing.js'

export const favoriteFilters = [
  {id:'mas_vendido',label:'Más vendidos'},
  {id:'novedad',label:'Novedades'},
  {id:'en_oferta',label:'En oferta'},
]
const rank = p => /^\d{1,4}$/.test(String(p.orden_favoritos ?? '')) && Number(p.orden_favoritos)>0 ? Number(p.orden_favoritos) : Infinity
export function favoriteProducts(products, filter) {
  return products.filter(p=>p.visible==='SI' && p.disponible!=='NO' && (filter==='en_oferta' ? hasOffer(p) : p[filter]==='SI'))
    .sort((a,b)=>(rank(a)===rank(b)?0:rank(a)<rank(b)?-1:1) || Number(a.orden)-Number(b.orden) || a.id.localeCompare(b.id))
}

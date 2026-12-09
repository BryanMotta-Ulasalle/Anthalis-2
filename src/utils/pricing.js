import {priceCents} from './content.js'
import {requiresQuote} from './presentation.js'

// Una oferta inválida nunca cambia el precio normal ni interrumpe el catálogo.
export function hasOffer(product) {
  if (requiresQuote(product) || product.en_oferta !== 'SI') return false
  try {
    const offer = priceCents(product.precio_oferta)
    return offer > 0 && offer < priceCents(product.precio)
  } catch { return false }
}
export const salePriceCents = product => priceCents(hasOffer(product) ? product.precio_oferta : product.precio)

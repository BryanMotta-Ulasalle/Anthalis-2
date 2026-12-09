import {money,priceCents} from '../utils/content.js'
import {requiresQuote} from '../utils/presentation.js'
import {hasOffer,salePriceCents} from '../utils/pricing.js'

export default function ProductPrice({product}) {
  if (requiresQuote(product)) return <>Por cotizar</>
  return <>{hasOffer(product) && <><span className="sr-only">Antes: </span><del>{money(priceCents(product.precio))}</del><span className="sr-only"> Ahora: </span>{' '}</>}<span>{money(salePriceCents(product))}</span></>
}

import Icon from '../../components/Icon.jsx'
import BouquetDesigner from './BouquetDesigner.jsx'
import ProductCustomizer from './ProductCustomizer.jsx'
import {productCustomization} from './personalizationModel.js'
import {productUrl as catalogProductUrl} from '../../utils/navigation.js'
import './custom-bouquet.css'

export default function CustomBouquet(props) {
  if (!props.product) return <BouquetDesigner preferences={props.preferences}/>
  const productUrl = props.productUrl ?? (typeof window !== 'undefined' ? new URL(catalogProductUrl(props.product.id), window.location.origin).href : '')
  const action = productCustomization(props.product, {productUrl})
  if (action.mode === 'whatsapp' && action.href) {
    return <a className="piece-customize" href={action.href} target="_blank" rel="noreferrer" aria-label={action.label + ': ' + props.product.nombre}>
      <Icon name="chat" size={18}/>{action.label}
    </a>
  }
  return <ProductCustomizer key={JSON.stringify(props.product)} product={props.product} label={action.label}/>
}

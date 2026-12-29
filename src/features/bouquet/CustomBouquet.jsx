import BouquetDesigner from './BouquetDesigner.jsx'
import ProductCustomizer from './ProductCustomizer.jsx'
import './custom-bouquet.css'

export default function CustomBouquet(props) {
  return props.product
    ? <ProductCustomizer key={JSON.stringify(props.product)} product={props.product}/>
    : <BouquetDesigner preferences={props.preferences}/>
}

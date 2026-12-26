import {productLabels} from '../features/catalog/catalogModel.js'
import './product-labels.css'

export default function ProductLabels({product}) {
  return <ul className="product-labels" aria-label="Estilo del arreglo">
    {productLabels(product).map(label => <li key={label.id} className={'product-label product-label--'+label.id}>{label.name}</li>)}
  </ul>
}

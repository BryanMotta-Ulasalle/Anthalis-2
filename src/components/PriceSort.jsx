import './price-sort.css'

export default function PriceSort({value,onChange,label='Ordenar por precio'}) {
  return <label className="price-sort">Ordenar<select aria-label={label} value={value} onChange={e=>onChange(e.target.value)}>
    <option value="seleccion">Selección Anthalis</option>
    <option value="precio">Precio: de menor a mayor</option>
    <option value="precio-desc">Precio: de mayor a menor</option>
  </select></label>
}

import './price-sort.css'

export default function PriceSort({value,onChange,label='Ordenar por precio'}) {
  return <label className="price-sort">Ordenar<select aria-label={label} value={value} onChange={e=>onChange(e.target.value)}>
    <option value="seleccion">Orden por defecto (A a Z)</option>
    <option value="popularidad">Ordenar por popularidad</option>
    <option value="ultimas">Ordenar por las últimas</option>
    <option value="precio">Ordenar por precio: bajo a alto</option>
    <option value="precio-desc">Ordenar por precio: alto a bajo</option>
  </select></label>
}

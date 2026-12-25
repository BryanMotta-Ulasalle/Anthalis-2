import './price-sort.css'

export default function PriceSort({value,onChange,label='Ordenar por precio',compact=false}) {
  return <label className="price-sort">Ordenar<select aria-label={label} value={value} onChange={e=>onChange(e.target.value)}>
    <option value="destacados">Destacados</option>
    <option value="precio">{compact?'Menor precio':'Ordenar por precio: bajo a alto'}</option>
    <option value="precio-desc">{compact?'Mayor precio':'Ordenar por precio: alto a bajo'}</option>
  </select></label>
}

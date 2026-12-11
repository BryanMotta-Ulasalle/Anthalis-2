import './price-sort.css'

export default function PriceSort({value,onChange,label='Ordenar por precio',compact=false}) {
  return <label className="price-sort">Ordenar<select aria-label={label} value={value} onChange={e=>onChange(e.target.value)}>
    <option value="seleccion">{compact?'Nombre: A a Z':'Orden por defecto (A a Z)'}</option>
    <option value="popularidad">{compact?'Popularidad':'Ordenar por popularidad'}</option>
    <option value="ultimas">{compact?'Más recientes':'Ordenar por las últimas'}</option>
    <option value="precio">{compact?'Menor precio':'Ordenar por precio: bajo a alto'}</option>
    <option value="precio-desc">{compact?'Mayor precio':'Ordenar por precio: alto a bajo'}</option>
  </select></label>
}

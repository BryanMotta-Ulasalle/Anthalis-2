import {useState} from 'react'
import {favoriteFilters,favoriteProducts} from './favorites.js'
import {Piece} from './Catalog.jsx'
import PriceSort from '../../components/PriceSort.jsx'
import {priceComparator} from './summary.js'
import './favorites.css'

export default function Favorites({products,order,hero}) {
  const [active,setActive]=useState(()=>favoriteFilters.find(filter=>favoriteProducts(products,filter.id).length)?.id || 'mas_vendido')
  const [sort,setSort]=useState('seleccion')
  const items=favoriteProducts(products,active)
  items.sort(priceComparator(sort))
  return <section id="favoritos" className="favorites" aria-labelledby="favorites-title">
    <div className="wrap">
      <div className="favorites-heading"><h2 id="favorites-title">{hero.favoritos_titulo} <span className="script">{hero.favoritos_acento}</span></h2><a href="/colecciones" className="text-link">Ver todo el catálogo →</a></div>
      <div className="favorites-tools"><div className="favorites-filters" role="group" aria-label="Filtrar favoritos">{favoriteFilters.map(f=><button key={f.id} type="button" aria-pressed={active===f.id} onClick={()=>setActive(f.id)}>{f.label}</button>)}</div><PriceSort value={sort} onChange={setSort} label="Ordenar favoritos por precio"/></div>
      <p className="favorites-count" role="status">{items.length===1?'1 arreglo':`${items.length} arreglos`} · {favoriteFilters.find(f=>f.id===active).label}</p>
      {items.length ? <ul className="pieces favorites-grid">{items.map(p=><Piece key={p.id} p={p} order={order} Heading="h3"/>)}</ul> : <div className="favorites-empty"><p>{active==='en_oferta'?'Por ahora no hay ofertas publicadas.':active==='novedad'?'Pronto compartiremos más novedades.':'Estamos preparando nuestra selección de favoritos.'}</p><a href="/colecciones" className="text-link">Explorar los arreglos</a></div>}
    </div>
  </section>
}

import {useMemo,useState,useEffect} from 'react'
import Icon from '../../components/Icon.jsx'
import ProductImage from '../../components/ProductImage.jsx'
import {collectionStyle,collectionTexture} from '../../config/collections.js'
import {priceComparator,stockLabel} from './summary.js'
import ProductPrice from '../../components/ProductPrice.jsx'
import {hasOffer} from '../../utils/pricing.js'
import PriceSort from '../../components/PriceSort.jsx'
import {tallaText} from './Facade.jsx'
import { BouquetFilterForm } from '../bouquet-search/BouquetSearch.jsx'
import { bouquetFilterSummary, bouquetOptions, groupBouquets, hasBouquetFilters, indexBouquets } from '../bouquet-search/flowerFilters.js'
import { bouquetSearchUrl, collectionUrl, navigate } from '../../utils/navigation.js'
import './catalog-tools.css'

export function Piece({p, order, Heading = 'h4', style, texture, lead}) {
  const q = order.quantities[p.id] || 0
  return <li className={'piece' + (style ? ' piece-tinted' : '') + (lead ? ' piece-lead' : '')} style={style} data-texture={texture || undefined} data-lit={q > 0 || undefined}>
    <div className="piece-frame">
      <ProductImage image={p.imagen} alt={p.nombre + ', arreglo floral de Anthalis'} loading="lazy" width="600" height="600"/>
      {hasOffer(p) && <span className="offer-badge">¡Oferta!</span>}
    </div>
    <Heading className="piece-name">{p.nombre}</Heading>
    <p className="piece-desc">{p.descripcion}</p>
    <div className="piece-foot">
      <p className="piece-price"><ProductPrice product={p}/></p>
      <p className="piece-stock">{tallaText([p.talla])} · {stockLabel(p)}</p>
      <button type="button" className="piece-add" onClick={() => order.change(p.id, 1)} disabled={p.disponible === 'NO' || q >= 99} aria-label={'Agregar ' + p.nombre + ' al pedido'}>
        <Icon name="plus" size={17}/>{q > 0 ? 'Añadir otro' : 'Añadir al pedido'}{q > 0 && <b aria-label={q + ' en tu pedido'}>{q}</b>}
      </button>
    </div>
  </li>
}

export default function Catalog({products, categories, order, route, compactHeading=false}) {
  const { collection: selected, query: searchQuery, bouquet } = route
  const [query, setQuery] = useState(searchQuery), [sort, setSort] = useState('seleccion')
  const [editingFlowers, setEditingFlowers] = useState(false)
  useEffect(()=>setQuery(searchQuery),[searchQuery,selected])
  useEffect(() => setEditingFlowers(false), [route.key])
  const active = categories.some(c => c.id === selected) ? selected : 'todos'
  const needle = query.trim().toLocaleLowerCase('es')
  const bouquetActive = hasBouquetFilters(bouquet)
  const bouquetIndex = useMemo(() => indexBouquets(products), [products])
  const flowerOptions = useMemo(() => bouquetOptions(bouquetIndex), [bouquetIndex])
  const filtered = useMemo(() => products
    .filter(p => (active === 'todos' || p.categoria === active) && (p.nombre + ' ' + p.descripcion + ' ' + p.talla).toLocaleLowerCase('es').includes(needle))
    .sort(priceComparator(sort)), [products, active, needle, sort])
  const bouquets = bouquetActive ? groupBouquets(filtered, bouquetIndex, bouquet) : null
  const count = bouquets ? bouquets.exact.length + bouquets.suggestions.length : filtered.length
  const countLabel = bouquets
    ? `${bouquets.exact.length} ${bouquets.exact.length === 1 ? 'coincidencia' : 'coincidencias'} · ${bouquets.suggestions.length} ${bouquets.suggestions.length === 1 ? 'sugerencia' : 'sugerencias'}`
    : `${count} ${count === 1 ? 'arreglo' : 'arreglos'}`
  const grouped = sort === 'seleccion' && !needle && !bouquetActive
  const bands = grouped ? categories
    .map((c, i) => ({c, i, items: filtered.filter(p => p.categoria === c.id)}))
    .filter(b => b.items.length).sort((a, b) => a.c.nombre.localeCompare(b.c.nombre, 'es')) : []

  function setSelected(collection) {
    navigate(bouquetActive ? bouquetSearchUrl(bouquet, { collection, query }) : collectionUrl(collection))
  }

  function applyFlowers(filters) {
    setEditingFlowers(false)
    navigate(bouquetSearchUrl(filters, { collection: active, query }))
  }

  function reset() {
    setQuery('')
    setEditingFlowers(false)
    navigate(collectionUrl())
  }

  return <section id="coleccion" className="catalog" aria-labelledby={compactHeading ? 'collections-title' : 'catalogo-title'}>
    {!compactHeading && <div className="wrap catalog-head">
      <h2 id="catalogo-title">Nuestras <span className="script">colecciones</span></h2>
      <p>{categories.length} colecciones y {products.length} arreglos. Cada diseño admite cambiar colores según la flor de temporada.</p>
    </div>}
    <div className="catalog-tools">
      <div className="wrap">
        <div className="tabs" role="group" aria-label="Filtrar por colección">
          <button type="button" aria-pressed={active === 'todos'} onClick={() => setSelected('todos')}>Todas</button>
          {categories.map(c => <button type="button" key={c.id} aria-pressed={active === c.id} onClick={() => setSelected(c.id)}>{c.nombre}</button>)}
        </div>
        <div className="tools-row">
          <label className="search"><Icon name="search" size={18}/><span className="sr-only">Buscar arreglos</span><input value={query} onChange={e => setQuery(e.target.value)} type="search" maxLength={80} placeholder="Rosas, girasoles, lirios…"/></label>
          <div className="catalog-selectors">
            <label className="collection-select">Colección<select aria-label="Filtrar por colección" value={active} onChange={e=>setSelected(e.target.value)}><option value="todos">Todas</option>{categories.map(c=><option key={c.id} value={c.id}>{c.nombre}</option>)}</select></label>
            <PriceSort value={sort} onChange={setSort} label="Ordenar catálogo" compact/>
          </div>
        </div>
        <p className="tools-count" aria-live="polite">{countLabel}</p>
      </div>
    </div>

    <div id="filtros-ramos" className="wrap catalog-bouquet-tools">
      {(flowerOptions.flowers.length > 0 || bouquetActive) && <div className="catalog-bouquet-bar">
        <button type="button" className="btn catalog-bouquet-toggle" aria-controls="catalog-bouquet-form" aria-expanded={editingFlowers}
          onClick={() => setEditingFlowers(open => !open)}>
          <Icon name="flower" size={18}/>{bouquetActive ? 'Cambiar flor o color' : 'Filtrar por flor y color'}
          <Icon name={editingFlowers ? 'minus' : 'plus'} size={16}/>
        </button>
        {bouquetActive && <div className="catalog-bouquet-current">
          <p>{bouquetFilterSummary(bouquet)}</p>
          <button type="button" className="text-link" onClick={() => applyFlowers({})}>Quitar flor y color</button>
        </div>}
      </div>}
      <div id="catalog-bouquet-form" className="catalog-bouquet-form" hidden={!editingFlowers}>
        {editingFlowers && <BouquetFilterForm options={flowerOptions} initial={bouquet} onSubmit={applyFlowers}/>}
      </div>
    </div>

    {bouquets ? count > 0 && <div className="wrap bouquet-results">
      <section aria-labelledby="bouquet-matches-title">
        <h3 id="bouquet-matches-title">Coincidencias</h3>
        {bouquets.exact.length > 0
          ? <CatalogPieces products={bouquets.exact} categories={categories} order={order} Heading="h4"/>
          : <p className="bouquet-results-note">No encontramos arreglos solo con las flores elegidas. Abajo verás combinaciones que sí las incluyen.</p>}
      </section>
      {bouquets.suggestions.length > 0 && <section aria-labelledby="bouquet-suggestions-title">
        <h3 id="bouquet-suggestions-title">Sugerencias</h3>
        <p className="bouquet-results-note">Respetan tus flores y colores e incluyen otras flores.</p>
        <CatalogPieces products={bouquets.suggestions} categories={categories} order={order} Heading="h4"/>
      </section>}
    </div> : grouped ? bands.map(({c, i, items}) => <CollectionBand key={c.id} c={c} i={i} items={items} order={order}/>)
      : count > 0 && <div className="wrap"><CatalogPieces products={filtered} categories={categories} order={order} Heading="h3"/></div>}

    {!count && <div className="wrap empty">
      <h3>No encontramos ese detalle.</h3>
      <p>{bouquetActive ? 'Prueba otra combinación de flores y color.' : 'Prueba con otra flor o mira todas las colecciones.'}</p>
      <button type="button" className="btn btn-stone" onClick={reset}>Ver todos los arreglos</button>
    </div>}
    <p className="wrap photo-caption">Imágenes de referencia. El arreglo final, sus colores y flores se confirman según la disponibilidad de temporada.</p>
  </section>
}

function CatalogPieces({ products, categories, order, Heading }) {
  return <ul className="pieces pieces-flat">{products.map(product => {
    const index = categories.findIndex(category => category.id === product.categoria)
    return <Piece key={product.id} p={product} order={order} Heading={Heading}
      style={collectionStyle(product.categoria, index)} texture={collectionTexture(product.categoria, index)}/>
  })}</ul>
}

function CollectionBand({c,i,items,order}) {
  const [sort,setSort]=useState('seleccion')
  const sorted=[...items].sort(priceComparator(sort))
  const meta=tallaText([...new Set(items.map(p=>p.talla))])+' · Color personalizable · '+items.length+(items.length===1?' arreglo':' arreglos')
  return <section className="band" style={collectionStyle(c.id,i)} aria-labelledby={'band-'+c.id}>
    <div className="band-field" data-texture={collectionTexture(c.id,i)||undefined} data-single={items.length===1||undefined}>
      <header className="band-head"><h3 id={'band-'+c.id} className="band-name">{c.nombre}</h3><p>{meta}</p>
        {items.length>1 && <PriceSort value={sort} onChange={setSort} label={'Ordenar '+c.nombre+' por precio'}/>}
      </header>
      <ul className="pieces">{sorted.map((p,n)=><Piece key={p.id} p={p} order={order} lead={sort==='seleccion'&&n===0&&items.length>2}/>)}</ul>
    </div>
  </section>
}

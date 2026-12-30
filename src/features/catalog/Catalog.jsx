import {useMemo,useState,useEffect} from 'react'
import Icon from '../../components/Icon.jsx'
import ProductImage from '../../components/ProductImage.jsx'
import {collectionStyle,collectionTexture} from '../../config/collections.js'
import {priceComparator,stockLabel} from './summary.js'
import {productInSubcategory} from './catalogModel.js'
import ProductPrice from '../../components/ProductPrice.jsx'
import ProductLabels from '../../components/ProductLabels.jsx'
import {hasOffer} from '../../utils/pricing.js'
import {requiresQuote} from '../../utils/presentation.js'
import PriceSort from '../../components/PriceSort.jsx'
import CustomBouquet from '../bouquet/CustomBouquet.jsx'
import {tallaText} from './Facade.jsx'
import { BouquetFilterForm } from '../bouquet-search/BouquetSearch.jsx'
import { bouquetFilterSummary, bouquetOptions, recommendBouquets, hasBouquetFilters, indexBouquets } from '../bouquet-search/flowerFilters.js'
import { bouquetSearchUrl, collectionUrl, navigate } from '../../utils/navigation.js'
import './catalog-tools.css'

export function Piece({p, order, Heading = 'h4', style, texture, lead, match, preferences}) {
  const q = order.quantities[p.id] || 0
  return <li id={'producto-' + p.id} className={'piece' + (style ? ' piece-tinted' : '') + (lead ? ' piece-lead' : '')} style={style} data-texture={texture || undefined} data-lit={q > 0 || undefined}>
    <div className="piece-frame">
      <ProductImage image={p.imagen} alt={p.nombre + ', arreglo floral de Anthalis'} loading="lazy" width="600" height="600"/>
      {hasOffer(p) && <span className="offer-badge">¡Oferta!</span>}
    </div>
    <ProductLabels product={p}/>
    <Heading className="piece-name">{p.nombre}</Heading>
    {p.codigo?.trim() && <p className="piece-code">{'Código\u00a0' + p.codigo.trim()}</p>}
    {match && <div className="piece-recommendation">
      <span className={'recommendation-label recommendation-label--'+match.kind}>{match.label}</span>
      {match.kind==='minimal' && match.total>1 && <small>{match.matched} de {match.total} flores elegidas</small>}
    </div>}
    <p className="piece-desc">{p.descripcion}</p>
    <div className="piece-foot">
      {!requiresQuote(p) && <p className="piece-price"><ProductPrice product={p}/></p>}
      <p className="piece-stock">{tallaText([p.talla])} · {stockLabel(p)}</p>
      <button type="button" className="piece-add" onClick={() => order.change(p.id, 1)} disabled={p.disponible === 'NO' || q >= 99} aria-label={'Agregar ' + p.nombre + ' al pedido'}>
        <Icon name="plus" size={17}/>{q > 0 ? 'Añadir otro' : 'Añadir al pedido'}{q > 0 && <b aria-label={q + ' en tu pedido'}>{q}</b>}
      </button>
      <CustomBouquet product={p} preferences={preferences}/>
    </div>
  </li>
}

export default function Catalog({products, categories, order, route, compactHeading=false}) {
  const { collection: selected, query = '', bouquet } = route
  const [sort, setSort] = useState('destacados')
  const [editingFlowers, setEditingFlowers] = useState(false)
  useEffect(() => setEditingFlowers(false), [route.key])
  const active = categories.some(c => c.id === selected) ? selected : 'todos'
  const needle = query.trim().toLocaleLowerCase('es')
  const bouquetActive = hasBouquetFilters(bouquet)
  const bouquetIndex = useMemo(() => indexBouquets(products), [products])
  const flowerOptions = useMemo(() => bouquetOptions(bouquetIndex), [bouquetIndex])
  const filtered = useMemo(() => products
    .filter(p => (active === 'todos' || productInSubcategory(p, active)) && (p.nombre + ' ' + p.descripcion + ' ' + p.talla + ' ' + (p.codigo || '')).toLocaleLowerCase('es').includes(needle))
    .sort(priceComparator(bouquetActive?'destacados':sort)), [products, active, needle, sort, bouquetActive])
  const recommendations = bouquetActive ? recommendBouquets(filtered, bouquetIndex, bouquet) : null
  const count = recommendations ? recommendations.length : filtered.length
  const grouped = sort === 'destacados' && !needle && !bouquetActive
  const bands = grouped ? categories
    .map((c, i) => ({c, i, items: filtered.filter(p => productInSubcategory(p, c.id))}))
    .filter(b => b.items.length).sort((a, b) => a.c.nombre.localeCompare(b.c.nombre, 'es')) : []

  function setSelected(collection) {
    navigate(bouquetActive ? bouquetSearchUrl(bouquet, { collection, query }) : collectionUrl(collection))
  }

  function applyFlowers(filters) {
    setEditingFlowers(false)
    navigate(bouquetSearchUrl(filters, { collection: active, query }))
  }

  function reset() {
    setEditingFlowers(false)
    navigate(collectionUrl())
  }

  return <section id="coleccion" className="catalog" aria-labelledby={compactHeading ? 'collections-title' : 'catalogo-title'}>
    {!compactHeading && !bouquetActive && <div className="wrap catalog-head">
      <h2 id="catalogo-title">Nuestras <span className="script">colecciones</span></h2>
      <p>{categories.length} colecciones y {products.length} arreglos. Cada diseño admite cambiar colores según la flor de temporada.</p>
    </div>}
    {!bouquetActive && <div className="catalog-tools">
      <div className="wrap">
        <div className="tools-row">
          <div className="catalog-selectors">
            <label className="collection-select">Colección<select aria-label="Filtrar por colección" value={active} onChange={e=>setSelected(e.target.value)}><option value="todos">Todas</option>{categories.map(c=><option key={c.id} value={c.id}>{c.nombre}</option>)}</select></label>
            <PriceSort value={sort} onChange={setSort} label="Ordenar catálogo" compact/>
          </div>
        </div>
        {needle && <div className="catalog-query">
          <p>Resultados para «{query}»</p>
          <button type="button" className="text-link" onClick={() => navigate(bouquetActive ? bouquetSearchUrl(bouquet, {collection:active}) : collectionUrl(active))}>Quitar búsqueda</button>
        </div>}
      </div>
    </div>}

    <div id="filtros-ramos" className="wrap catalog-bouquet-tools">
      {(flowerOptions.flowers.length > 0 || bouquetActive) && <div className="catalog-bouquet-bar">
        <button type="button" className="btn catalog-bouquet-toggle" aria-controls="catalog-bouquet-form" aria-expanded={editingFlowers}
          onClick={() => setEditingFlowers(open => !open)}>
          <Icon name="flower" size={18}/>{bouquetActive ? 'Cambiar preferencias' : 'Elegir flores y colores'}
          <Icon name={editingFlowers ? 'minus' : 'plus'} size={16}/>
        </button>
        {bouquetActive && <div className="catalog-bouquet-current">
          <p>Preferencias: {bouquetFilterSummary(bouquet)}</p>
          <button type="button" className="text-link" onClick={() => applyFlowers({})}>Quitar preferencias</button>
        </div>}
      </div>}
      {bouquetActive && (active!=='todos' || needle) && <div className="catalog-preference-context">
        {active!=='todos' && <p>Colección: {categories.find(category=>category.id===active)?.nombre}. <button type="button" className="text-link" onClick={()=>setSelected('todos')}>Buscar en todas</button></p>}
        {needle && <p>Búsqueda: «{query}». <button type="button" className="text-link" onClick={()=>navigate(bouquetSearchUrl(bouquet,{collection:active}))}>Quitar búsqueda</button></p>}
      </div>}
      <div id="catalog-bouquet-form" className="catalog-bouquet-form" hidden={!editingFlowers}>
        {editingFlowers && <BouquetFilterForm options={flowerOptions} initial={bouquet} onSubmit={applyFlowers}/>}
      </div>
    </div>

    <div className="wrap catalog-design-callout"><CustomBouquet key={route.key} preferences={bouquet}/></div>
    {recommendations ? <div className="wrap bouquet-results">
      <section aria-labelledby="bouquet-recommendations-title">
        <h2 id="bouquet-recommendations-title">Ramos recomendados</h2>
        <p className="bouquet-results-note">Encuentra las opciones que más se acercan a tu búsqueda, ordenadas de mayor a menor coincidencia. Los colores y la disponibilidad se confirman con Anthalis.</p>
        {recommendations[0]?.kind==='alternative' && <p className="bouquet-results-note" role="status">Ningún ramo coincide con las flores elegidas. Estas son otras opciones para explorar o consultar una adaptación.</p>}
        {count>0 && <CatalogPieces products={recommendations.map(item=>item.product)} categories={categories} order={order} Heading="h3" matches={recommendations} preferences={bouquet}/>}
      </section>
    </div> : grouped ? bands.map(({c, i, items}) => <CollectionBand key={c.id} c={c} i={i} items={items} order={order}/>)
      : count > 0 && <div className="wrap"><CatalogPieces products={filtered} categories={categories} order={order} Heading="h3"/></div>}

    {!count && <div className="wrap empty">
      <h3>No encontramos ese detalle.</h3>
      <p>{bouquetActive ? 'No hay arreglos disponibles con la colección o búsqueda actual. Puedes explorar todo el catálogo.' : 'Prueba con otra flor o mira todas las colecciones.'}</p>
      <button type="button" className="btn btn-stone" onClick={reset}>Ver todos los arreglos</button>
    </div>}
    <p className="wrap photo-caption">Imágenes de referencia. El arreglo final, sus colores y flores se confirman según la disponibilidad de temporada.</p>
  </section>
}

function CatalogPieces({ products, categories, order, Heading, matches=[], preferences }) {
  const matchById=new Map(matches.map(match=>[match.product.id,match]))
  return <ul className="pieces pieces-flat">{products.map(product => {
    const index = categories.findIndex(category => category.id === product.categoria)
    return <Piece key={product.id} p={product} order={order} Heading={Heading} match={matchById.get(product.id)} preferences={preferences}
      style={collectionStyle(product.categoria, index)} texture={collectionTexture(product.categoria, index)}/>
  })}</ul>
}

function CollectionBand({c,i,items,order}) {
  const [sort,setSort]=useState('destacados')
  const sorted=[...items].sort(priceComparator(sort))
  const meta=tallaText([...new Set(items.map(p=>p.talla))])+' · Color personalizable · '+items.length+(items.length===1?' arreglo':' arreglos')
  return <section className="band" style={collectionStyle(c.id,i)} aria-labelledby={'band-'+c.id}>
    <div className="band-field" data-texture={collectionTexture(c.id,i)||undefined} data-single={items.length===1||undefined}>
      <header className="band-head"><h3 id={'band-'+c.id} className="band-name">{c.nombre}</h3><p>{meta}</p>
        {items.length>1 && <PriceSort value={sort} onChange={setSort} label={'Ordenar '+c.nombre+' por precio'}/>}
      </header>
      <ul className="pieces">{sorted.map((p,n)=><Piece key={p.id} p={p} order={order} lead={sort==='destacados'&&n===0&&items.length>2}/>)}</ul>
    </div>
  </section>
}

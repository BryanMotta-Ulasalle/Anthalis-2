import Catalog from '../features/catalog/Catalog.jsx'
import {collectionDescription} from '../config/collections.js'
import {hasBouquetFilters} from '../features/bouquet-search/flowerFilters.js'

export default function Collections({products,categories,order,route,stale}) {
  const selected = categories.find(category => category.id === route.collection)
  const designCount = selected ? products.filter(product => product.categoria === selected.id).length : 0
  const recommending = hasBouquetFilters(route.bouquet)
  return <main id="contenido" tabIndex={-1} className={'collections-page'+(recommending?' collections-page--recommendations':'')}>
    <div className="wrap collections-intro">
      <a href="/" className="text-link">← Volver al inicio</a>
      {recommending ? <h1 id="collections-title" className="sr-only">Ramos recomendados</h1> : <>
        <h1 id="collections-title">{selected ? 'Colección' : 'Nuestras'} <span className="script">{selected ? selected.nombre : 'colecciones'}</span></h1>
        <p className="collection-description">{selected ? collectionDescription(selected) : 'Encuentra el detalle que acompaña tu momento.'}</p>
        {selected && <p className="collection-meta">{designCount} {designCount === 1 ? 'diseño' : 'diseños'} · Colores personalizables</p>}
        {!selected && <p>{categories.length} colecciones y {products.length} arreglos. Cada diseño admite cambiar colores según la flor de temporada.</p>}
      </>}
    </div>
    {stale && <p className="wrap notice" role="status">Mostramos contenido guardado. Confirma precios y disponibilidad al coordinar.</p>}
    <Catalog {...{products,categories,order,route}} compactHeading/>
  </main>
}

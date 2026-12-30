import Catalog from '../features/catalog/Catalog.jsx'
import {collectionDescription} from '../config/collections.js'
import {hasBouquetFilters} from '../features/bouquet-search/flowerFilters.js'
import {productInSubcategory} from '../features/catalog/catalogModel.js'

export default function Collections({products,categories,order,route,stale}) {
  const collectionCategories = categories.filter(category => (category.categoria_padre || 'colecciones') === 'colecciones')
  const searchingAll = Boolean(route.query.trim()) || hasBouquetFilters(route.bouquet)
  const visibleCategories = searchingAll ? categories : collectionCategories
  const visibleProducts = searchingAll ? products : products.filter(product => collectionCategories.some(category => productInSubcategory(product, category.id)))
  const selected = visibleCategories.find(category => category.id === route.collection)
  const designCount = selected ? visibleProducts.filter(product => productInSubcategory(product, selected.id)).length : 0
  const recommending = hasBouquetFilters(route.bouquet)
  return <main id="contenido" tabIndex={-1} className={'collections-page'+(recommending?' collections-page--recommendations':'')}>
    <div className="wrap collections-intro">
      <a href="/" className="text-link">← Volver al inicio</a>
      {recommending ? <h1 id="collections-title" className="sr-only">Ramos recomendados</h1> : <>
        <h1 id="collections-title">{selected ? 'Colección' : 'Nuestras'} <span className="script">{selected ? selected.nombre : 'colecciones'}</span></h1>
        <p className="collection-description">{selected ? collectionDescription(selected) : 'Encuentra el detalle que acompaña tu momento.'}</p>
        {selected && <p className="collection-meta">{designCount} {designCount === 1 ? 'diseño' : 'diseños'} · Colores personalizables</p>}
        {!selected && <p>{visibleCategories.length} colecciones y {visibleProducts.length} arreglos. Cada diseño admite cambiar colores según la flor de temporada.</p>}
      </>}
    </div>
    {stale && <p className="wrap notice" role="status">Mostramos contenido guardado. Confirma precios y disponibilidad al coordinar.</p>}
    <Catalog products={visibleProducts} categories={visibleCategories} order={order} route={route} compactHeading/>
  </main>
}

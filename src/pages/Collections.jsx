import Catalog from '../features/catalog/Catalog.jsx'

export default function Collections({products,categories,order,route,stale}) {
  return <main id="contenido" tabIndex={-1} className="collections-page">
    <div className="wrap collections-intro"><a href="/" className="text-link">← Volver al inicio</a><h1>Nuestras <span className="script">colecciones</span></h1><p>Encuentra el detalle que acompaña tu momento.</p></div>
    {stale && <p className="wrap notice" role="status">Mostramos contenido guardado. Confirma precios y disponibilidad al coordinar.</p>}
    <Catalog {...{products,categories,order,route}} compactHeading/>
  </main>
}

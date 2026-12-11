import Catalog from '../features/catalog/Catalog.jsx'
import {collectionUrl,navigate} from '../utils/navigation.js'

export default function Collections({products,categories,order,selected,searchQuery,stale}) {
  return <main id="contenido" tabIndex={-1} className="collections-page">
    <div className="wrap collections-intro"><a href="/" className="text-link">← Volver al inicio</a><h1>Colecciones <span className="script">Anthalis</span></h1><p>Encuentra el detalle que acompaña tu momento.</p></div>
    {stale && <p className="wrap notice" role="status">Mostramos contenido guardado. Confirma precios y disponibilidad al coordinar.</p>}
    <Catalog {...{products,categories,order,selected,searchQuery}} compactHeading setSelected={id=>navigate(collectionUrl(id))}/>
  </main>
}

import Icon from '../../components/Icon.jsx'
import ProductImage from '../../components/ProductImage.jsx'
import {collectionCardStyle} from '../../config/collections.js'
import {summarize,byName} from './summary.js'

export const tallaText = tallas => tallas.map(t => /confirmar/i.test(t) ? 'Talla por confirmar' : 'Talla ' + t.toLocaleLowerCase('es')).join(' · ')

// Arcos de color suave: una tarjeta por colección, con su arreglo principal.
export default function Facade({categories, products, order, onOpen}) {
  const collectionCategories = categories.filter(c => (c.categoria_padre || 'colecciones') === 'colecciones')
  const niches = collectionCategories.map((c, i) => ({c, i, ...summarize(c, products, order.quantities)})).filter(n => n.lead)
  niches.sort((a,b)=>byName(a.c,b.c))
  return <section className="facade" aria-labelledby="colecciones-title">
    <div className="wrap facade-heading"><h2 id="colecciones-title">Nuestras <span className="script">colecciones</span></h2></div>
    <ul className="facade-row" aria-label="Colecciones">
      {niches.map(({c, i, lead, inOrder, items}) =>
        <li key={c.id} className="niche" style={collectionCardStyle(c.id, i)} data-lit={inOrder > 0 || undefined}>
          <div className="niche-arch">
            <div className="niche-hollow">
              <h3 className="niche-name">
                <button type="button" className="niche-open" onClick={() => onOpen(c.id)}>
                  {c.nombre}<span className="sr-only">: ver {items.length} {items.length===1?'diseño':'diseños'} de la colección</span>
                </button>
              </h3>
              <div className="niche-canvas">
                <ProductImage image={lead.imagen} alt={lead.nombre + ', arreglo de la colección ' + c.nombre} width="400" height="400" loading={i < 2 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : undefined}/>
              </div>
            </div>
          </div>
          <div className="niche-plinth">
            <p className="niche-count">{items.length} {items.length===1?'diseño':'diseños'}</p>
            <button type="button" className="niche-view" onClick={() => onOpen(c.id)} aria-label={'Ver colección ' + c.nombre}>
              Ver colección<Icon name="arrow" size={18}/>
            </button>
          </div>
        </li>)}
    </ul>
    <div className="wrap facade-actions">
      <a href="/catalogo" className="btn btn-gold">Ver catálogo completo<Icon name="arrow" size={18}/></a>
    </div>
  </section>
}

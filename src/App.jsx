import {useRef} from 'react'
import {useContent} from './hooks/useContent.js'
import {useOrder} from './hooks/useOrder.js'
import {valuesOf} from './config/data.js'
import Header from './layout/Header.jsx'
import Footer from './layout/Footer.jsx'
import Home from './pages/Home.jsx'
import Collections from './pages/Collections.jsx'
import GeneralCatalog from './features/catalog/GeneralCatalog.jsx'
import {useNavigation} from './hooks/useNavigation.js'
import OrderDialog from './features/order/OrderDialog.jsx'
import Icon from './components/Icon.jsx'
import {businessWhatsApp} from './config/site.js'
import {customerHomeContent,customerQuestion} from './utils/presentation.js'
import {prepareCatalog} from './features/catalog/catalogModel.js'

export default function App() {
  const route = useNavigation()
  const content = useContent(), dialog = useRef(null)
  const business = {...valuesOf(content.negocio.rows), whatsapp: businessWhatsApp}, hero = customerHomeContent(valuesOf(content.portada.rows)), info = valuesOf(content.informacion.rows)
  const {mainCategories, subcategories, categories, products} = prepareCatalog(content.categorias_principales.rows, content.categorias.rows, content.productos.rows)
  const questions = content.preguntas.rows.filter(q => q.visible === 'SI').map(customerQuestion).sort((a, b) => Number(a.orden) - Number(b.orden))
  const moments = content.momentos.rows.filter(photo => photo.visible === 'SI').sort((a,b)=>Number(a.orden)-Number(b.orden))
  const carousel = content.carrusel?.rows ?? []
  const order = useOrder(products), openOrder = () => dialog.current.showModal()
  const stale = Object.values(content).some(s => s.stale)
  return <>
    <a href="#contenido" className="skip-link">Saltar al contenido</a>
    <div id="inicio"/>
    <Header business={business} count={order.count} openOrder={openOrder} categories={categories} route={route}/>
    {route.generalCatalog
      ? <GeneralCatalog {...{mainCategories, subcategories, categories, products, order, route}} stale={stale}/>
      : route.catalog
        ? <Collections {...{products, categories, order}} route={route} stale={stale}/>
        : <Home {...{hero, info, questions, categories, subcategories, products, order, moments, carousel}} stale={stale}/>}
    <Footer business={business} info={info}/>
    {order.count > 0 && <button type="button" className="floating-order" onClick={openOrder}>
      <Icon name="bag" size={19}/>Ver mi pedido<b>{order.count}</b>
    </button>}
    <span className="sr-only" role="status">{order.notice}</span>
    <OrderDialog {...{dialog, business, order}}/>
  </>
}

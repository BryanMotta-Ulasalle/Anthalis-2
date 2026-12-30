import {useMemo, useState} from 'react'
import Icon from '../../components/Icon.jsx'
import ProductImage from '../../components/ProductImage.jsx'
import ProductPrice from '../../components/ProductPrice.jsx'
import ProductLabels from '../../components/ProductLabels.jsx'
import PriceSort from '../../components/PriceSort.jsx'
import CustomBouquet from '../bouquet/CustomBouquet.jsx'
import {collectionStyle, collectionTexture, collectionDescription} from '../../config/collections.js'
import {generalCatalogUrl} from '../../utils/navigation.js'
import {hasOffer} from '../../utils/pricing.js'
import {requiresQuote} from '../../utils/presentation.js'
import {productInSubcategory, subcategoriesForCategory, productsForSubcategory} from './catalogModel.js'
import {priceComparator, stockLabel} from './summary.js'
import {tallaText} from './Facade.jsx'
import {Piece} from './Catalog.jsx'
import './general-catalog.css'

function CatalogCard({href, title, image, alt, countLabel, actionLabel = 'Explorar', priority = false}) {
  return <li className="catalog-arch-card">
    <div className="catalog-arch-frame">
      <div className="catalog-arch-hollow">
        <div className="catalog-arch-media">
          <ProductImage image={image} alt={alt} width="600" height="600" loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined}/>
        </div>
      </div>
    </div>
    <div className="catalog-arch-plinth">
      <h2 className="catalog-arch-title">
        <a href={href} className="catalog-arch-link">{title}</a>
      </h2>
      {countLabel && <p className="catalog-arch-count">{countLabel}</p>}
      <span className="catalog-arch-cta" aria-hidden="true">{actionLabel}<Icon name="arrow" size={16}/></span>
    </div>
  </li>
}

function Breadcrumbs({items}) {
  return <nav className="catalog-breadcrumbs" aria-label="Ruta del catálogo">
    <ol>
      {items.map((item, index) => {
        const last = index === items.length - 1
        return <li key={item.label}>
          {index > 0 && <span className="catalog-breadcrumb-sep" aria-hidden="true">/</span>}
          {last || !item.href
            ? <span aria-current={last ? 'page' : undefined}>{item.label}</span>
            : <a href={item.href}>{item.label}</a>}
        </li>
      })}
    </ol>
  </nav>
}

export default function GeneralCatalog({mainCategories, subcategories, categories, products, order, route, stale}) {
  const [sort, setSort] = useState('destacados')

  const uniqueProducts = useMemo(() => {
    const map = new Map()
    for (const product of products) {
      if (!map.has(product.id)) map.set(product.id, product)
    }
    return [...map.values()]
  }, [products])

  const activeSub = route.subcategory ? subcategories.find(sub => sub.id === route.subcategory) : null
  const activeMain = route.subcategory
    ? (mainCategories.find(main => main.id === route.category && activeSub?.categoria_padre === main.id)
      || mainCategories.find(main => main.id === activeSub?.categoria_padre))
    : (route.category ? mainCategories.find(main => main.id === route.category) : null)

  const subItems = useMemo(() => activeSub
    ? [...productsForSubcategory(uniqueProducts, activeSub.id)].sort(priceComparator(sort))
    : [], [activeSub, uniqueProducts, sort])

  const allItems = useMemo(() => route.allProducts
    ? [...uniqueProducts].sort(priceComparator(sort))
    : [], [route.allProducts, uniqueProducts, sort])

  // Ficha individual de producto (/catalogo?producto=<id>).
  if (route.product) {
    const activeProduct = uniqueProducts.find(product => product.id === route.product)
    if (!activeProduct) {
      return <main id="contenido" tabIndex={-1} className="general-catalog">
        <section className="wrap general-catalog-head">
          <a href={generalCatalogUrl()} className="text-link">← Volver</a>
          <Breadcrumbs items={[{label: 'Catálogo', href: generalCatalogUrl()}, {label: 'Arreglo no disponible'}]}/>
          <div className="empty">
            <h1>No encontramos este arreglo.</h1>
            <p>Puede estar agotado temporalmente o ya no formar parte del catálogo actual.</p>
            <a href={generalCatalogUrl()} className="btn btn-stone">Explorar el catálogo</a>
          </div>
        </section>
      </main>
    }
    const productSub = subcategories.find(sub => productInSubcategory(activeProduct, sub.id))
    const productMain = productSub ? mainCategories.find(main => main.id === productSub.categoria_padre) : null
    const backHref = productSub
      ? generalCatalogUrl({category: productMain?.id || productSub.categoria_padre, subcategory: productSub.id})
      : generalCatalogUrl()
    const crumbs = [
      {label: 'Catálogo', href: generalCatalogUrl()},
      ...(productMain ? [{label: productMain.nombre, href: generalCatalogUrl({category: productMain.id})}] : []),
      ...(productSub ? [{label: productSub.nombre, href: backHref}] : []),
      {label: activeProduct.nombre},
    ]
    const themeId = productSub?.id || activeProduct.categoria
    const themeIndex = categories.findIndex(category => category.id === themeId)
    const q = order.quantities[activeProduct.id] || 0
    const code = String(activeProduct.codigo ?? '').trim()
    return <main id="contenido" tabIndex={-1} className="general-catalog">
      <section className="wrap general-catalog-head">
        <a href={backHref} className="text-link">← Volver</a>
        <Breadcrumbs items={crumbs}/>
      </section>
      {stale && <p className="wrap notice" role="status">Mostramos contenido guardado. Confirma precios y disponibilidad al coordinar.</p>}
      <section className="wrap general-catalog-body" aria-labelledby="product-detail-title">
        <article className="product-detail" style={collectionStyle(themeId, themeIndex)} data-texture={collectionTexture(themeId, themeIndex) || undefined} data-lit={q > 0 || undefined}>
          <div className="product-detail-media piece-frame">
            <ProductImage image={activeProduct.imagen} alt={activeProduct.nombre + ', arreglo floral de Anthalis'} width="900" height="900" loading="eager" fetchPriority="high"/>
            {hasOffer(activeProduct) && <span className="offer-badge">¡Oferta!</span>}
          </div>
          <div className="product-detail-body">
            <ProductLabels product={activeProduct}/>
            <h1 id="product-detail-title" className="product-detail-name">{activeProduct.nombre}</h1>
            {code && <p className="piece-code">{'Código\u00a0' + code}</p>}
            <p className="product-detail-desc">{activeProduct.descripcion}</p>
            <div className="product-detail-foot">
              {!requiresQuote(activeProduct) && <p className="piece-price product-detail-price"><ProductPrice product={activeProduct}/></p>}
              <p className="piece-stock">{tallaText([activeProduct.talla])} · {stockLabel(activeProduct)}</p>
              <button type="button" className="piece-add" onClick={() => order.change(activeProduct.id, 1)} disabled={activeProduct.disponible === 'NO' || q >= 99} aria-label={'Agregar ' + activeProduct.nombre + ' al pedido'}>
                <Icon name="plus" size={17}/>{q > 0 ? 'Añadir otro' : 'Añadir al pedido'}{q > 0 && <b aria-label={q + ' en tu pedido'}>{q}</b>}
              </button>
              <CustomBouquet product={activeProduct}/>
            </div>
          </div>
        </article>
        <p className="photo-caption">Imágenes de referencia. El arreglo final, sus colores y flores se confirman según la disponibilidad de temporada.</p>
      </section>
    </main>
  }

  // Nivel 3a: Todos los productos visibles sin duplicados.
  if (route.allProducts) {
    return <main id="contenido" tabIndex={-1} className="general-catalog">
      <section className="wrap general-catalog-head" aria-labelledby="general-catalog-title">
        <a href={generalCatalogUrl()} className="text-link">← Volver</a>
        <Breadcrumbs items={[{label: 'Catálogo', href: generalCatalogUrl()}, {label: 'Todos los productos'}]}/>
        <h1 id="general-catalog-title">Todos los <span className="script">productos</span></h1>
        <p className="general-catalog-lead">Explora cada arreglo disponible en el catálogo Anthalis.</p>
      </section>
      {stale && <p className="wrap notice" role="status">Mostramos contenido guardado. Confirma precios y disponibilidad al coordinar.</p>}
      <section className="wrap general-catalog-body" aria-label="Listado completo de productos">
        <div className="general-catalog-bar">
          <p className="general-catalog-count">{allItems.length} {allItems.length === 1 ? 'arreglo' : 'arreglos'}</p>
          {allItems.length > 1 && <PriceSort value={sort} onChange={setSort} label="Ordenar todos los productos por precio" compact/>}
        </div>
        {allItems.length > 0 ? <ul className="pieces pieces-flat">
          {allItems.map(product => {
            const index = categories.findIndex(category => category.id === product.categoria)
            return <Piece key={product.id} p={product} order={order} Heading="h2" style={collectionStyle(product.categoria, index)} texture={collectionTexture(product.categoria, index)}/>
          })}
        </ul> : <div className="empty">
          <h2>Aún no hay arreglos disponibles.</h2>
          <p>Vuelve pronto o explora nuestras categorías principales.</p>
          <a href={generalCatalogUrl()} className="btn btn-stone">Volver al catálogo</a>
        </div>}
        <p className="photo-caption">Imágenes de referencia. El arreglo final, sus colores y flores se confirman según la disponibilidad de temporada.</p>
      </section>
    </main>
  }

  // Nivel 3b: Productos de una subcategoría.
  if (route.subcategory) {
    if (!activeSub) {
      return <main id="contenido" tabIndex={-1} className="general-catalog">
        <section className="wrap general-catalog-head">
          <a href={generalCatalogUrl()} className="text-link">← Volver</a>
          <Breadcrumbs items={[{label: 'Catálogo', href: generalCatalogUrl()}, {label: 'Subcategoría no disponible'}]}/>
          <div className="empty">
            <h1>No encontramos esta subcategoría.</h1>
            <p>Puede estar oculta temporalmente o no contar con arreglos disponibles.</p>
            <a href={generalCatalogUrl()} className="btn btn-stone">Explorar el catálogo</a>
          </div>
        </section>
      </main>
    }
    const backHref = activeMain ? generalCatalogUrl({category: activeMain.id}) : generalCatalogUrl()
    const crumbs = [
      {label: 'Catálogo', href: generalCatalogUrl()},
      ...(activeMain ? [{label: activeMain.nombre, href: backHref}] : []),
      {label: activeSub.nombre},
    ]
    const subIndex = categories.findIndex(category => category.id === activeSub.id)
    return <main id="contenido" tabIndex={-1} className="general-catalog">
      <section className="wrap general-catalog-head" aria-labelledby="general-catalog-title">
        <a href={backHref} className="text-link">← Volver</a>
        <Breadcrumbs items={crumbs}/>
        <h1 id="general-catalog-title">{activeSub.nombre}</h1>
        <p className="general-catalog-lead">{collectionDescription(activeSub)}</p>
      </section>
      {stale && <p className="wrap notice" role="status">Mostramos contenido guardado. Confirma precios y disponibilidad al coordinar.</p>}
      <section className="wrap general-catalog-body" aria-label={'Productos de ' + activeSub.nombre}>
        <div className="general-catalog-bar">
          <p className="general-catalog-count">{subItems.length} {subItems.length === 1 ? 'arreglo' : 'arreglos'}</p>
          {subItems.length > 1 && <PriceSort value={sort} onChange={setSort} label={'Ordenar ' + activeSub.nombre + ' por precio'} compact/>}
        </div>
        {subItems.length > 0 ? <ul className="pieces pieces-flat">
          {subItems.map(product => {
            const index = subIndex >= 0 ? subIndex : categories.findIndex(category => category.id === product.categoria)
            const themeId = subIndex >= 0 ? activeSub.id : product.categoria
            return <Piece key={product.id} p={product} order={order} Heading="h2" style={collectionStyle(themeId, index)} texture={collectionTexture(themeId, index)}/>
          })}
        </ul> : <div className="empty">
          <h2>No hay arreglos disponibles aquí por ahora.</h2>
          <p>Explora otras subcategorías o mira el catálogo completo.</p>
          <a href={backHref} className="btn btn-stone">Volver a {activeMain ? activeMain.nombre : 'Catálogo'}</a>
        </div>}
        <p className="photo-caption">Imágenes de referencia. El arreglo final, sus colores y flores se confirman según la disponibilidad de temporada.</p>
      </section>
    </main>
  }

  // Nivel 2: Subcategorías de una categoría principal.
  if (route.category) {
    if (!activeMain) {
      return <main id="contenido" tabIndex={-1} className="general-catalog">
        <section className="wrap general-catalog-head">
          <a href={generalCatalogUrl()} className="text-link">← Volver</a>
          <Breadcrumbs items={[{label: 'Catálogo', href: generalCatalogUrl()}, {label: 'Categoría no disponible'}]}/>
          <div className="empty">
            <h1>No encontramos esta categoría.</h1>
            <p>Puede estar oculta temporalmente o no tener subcategorías disponibles.</p>
            <a href={generalCatalogUrl()} className="btn btn-stone">Explorar el catálogo</a>
          </div>
        </section>
      </main>
    }
    const childSubs = subcategoriesForCategory(subcategories, activeMain.id)
    return <main id="contenido" tabIndex={-1} className="general-catalog">
      <section className="wrap general-catalog-head" aria-labelledby="general-catalog-title">
        <a href={generalCatalogUrl()} className="text-link">← Volver</a>
        <Breadcrumbs items={[{label: 'Catálogo', href: generalCatalogUrl()}, {label: activeMain.nombre}]}/>
        <h1 id="general-catalog-title">{activeMain.nombre}</h1>
        <p className="general-catalog-lead">{childSubs.length} {childSubs.length === 1 ? 'subcategoría disponible' : 'subcategorías disponibles'}. Elige una para ver sus diseños.</p>
      </section>
      {stale && <p className="wrap notice" role="status">Mostramos contenido guardado. Confirma precios y disponibilidad al coordinar.</p>}
      <section className="wrap general-catalog-body" aria-label={'Subcategorías de ' + activeMain.nombre}>
        {childSubs.length > 0 ? <ul className="catalog-arch-grid">
          {childSubs.map((sub, index) => {
            const count = productsForSubcategory(uniqueProducts, sub.id).length
            return <CatalogCard
              key={sub.id}
              href={generalCatalogUrl({category: activeMain.id, subcategory: sub.id})}
              title={sub.nombre}
              image={sub.imagen}
              alt={sub.nombre + ', subcategoría de ' + activeMain.nombre}
              countLabel={count + (count === 1 ? ' arreglo' : ' arreglos')}
              actionLabel="Ver arreglos"
              priority={index < 2}
            />
          })}
        </ul> : <div className="empty">
          <h2>No hay subcategorías disponibles.</h2>
          <p>Explora el resto del catálogo Anthalis.</p>
          <a href={generalCatalogUrl()} className="btn btn-stone">Volver al catálogo</a>
        </div>}
      </section>
    </main>
  }

  // Nivel 1: Categorías principales.
  return <main id="contenido" tabIndex={-1} className="general-catalog">
    <section className="wrap general-catalog-head" aria-labelledby="general-catalog-title">
      <a href="/" className="text-link">← Volver al inicio</a>
      <h1 id="general-catalog-title">Catálogo <span className="script">Anthalis</span></h1>
      <p className="general-catalog-lead">Explora nuestros arreglos por categoría o recorre el catálogo completo.</p>
      <div className="general-catalog-actions">
        <a href={generalCatalogUrl({all: true})} className="btn btn-gold">Ver todos los productos<Icon name="arrow" size={18}/></a>
      </div>
    </section>
    {stale && <p className="wrap notice" role="status">Mostramos contenido guardado. Confirma precios y disponibilidad al coordinar.</p>}
    <section className="wrap general-catalog-body" aria-label="Categorías principales del catálogo">
      {mainCategories.length > 0 ? <ul className="catalog-arch-grid">
        {mainCategories.map((main, index) => {
          const childSubs = subcategoriesForCategory(subcategories, main.id)
          return <CatalogCard
            key={main.id}
            href={generalCatalogUrl({category: main.id})}
            title={main.nombre}
            image={main.imagen}
            alt={main.nombre + ', categoría principal de Anthalis'}
            countLabel={childSubs.length + (childSubs.length === 1 ? ' subcategoría' : ' subcategorías')}
            actionLabel="Explorar"
            priority={index < 2}
          />
        })}
      </ul> : <div className="empty">
        <h2>Estamos actualizando el catálogo.</h2>
        <p>Mientras tanto puedes ver todos los arreglos disponibles.</p>
        <a href={generalCatalogUrl({all: true})} className="btn btn-stone">Ver todos los productos</a>
      </div>}
    </section>
  </main>
}

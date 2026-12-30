import {searchUrl,navigate} from '../utils/navigation.js'
import './navigation.css'
import {useState,useRef,useEffect} from 'react'
import Icon from '../components/Icon.jsx'
import {bouquetConfig} from '../config/bouquet.js'

// Símbolo y nombre recortados del logo original; no se redibuja la identidad.
export function Brand({name = 'Anthalis', descriptor = 'Florería en Arequipa'}) {
  return <a href="/" className="brand" aria-label={name + ', ' + descriptor + ', inicio'}>
    <svg className="brand-symbol" viewBox="25 0 275 275" aria-hidden="true" focusable="false">
      <image href="/media/logo.webp" width="325" height="353"/>
    </svg>
    <svg className="brand-wordmark" viewBox="0 277 325 67" aria-hidden="true" focusable="false">
      <image href="/media/logo.webp" width="325" height="353"/>
    </svg>
  </a>
}

function MenuSearch({onSearch}) {
  return <form className="menu-search" role="search" onSubmit={e=>{e.preventDefault();onSearch(new FormData(e.currentTarget).get('buscar'))}}>
    <label className="sr-only" htmlFor="menu-search-input">Buscar arreglos en el catálogo</label>
    <Icon name="search" size={20}/><input id="menu-search-input" name="buscar" type="search" placeholder="Rosas, girasoles, una colección…" maxLength={80}/>
    <button type="submit" aria-label="Buscar en el catálogo"><Icon name="arrow" size={20}/></button>
  </form>
}

export default function Header({business, count, openOrder, route}) {
  const panel=useRef(null), trigger=useRef(null)
  const [panelOpen,setPanelOpen]=useState(false)
  const close=()=>{panel.current?.close();setPanelOpen(false)}
  const showPanel=()=>{panel.current?.showModal();setPanelOpen(true)}
  useEffect(()=>{close()},[route.key])
  useEffect(()=>{
    if (!panelOpen) return
    const previous=document.body.style.overflow
    document.body.style.overflow='hidden'
    const resize=()=>{if(window.innerWidth>=1100){panel.current?.close();setPanelOpen(false)}}
    window.addEventListener('resize',resize)
    return ()=>{document.body.style.overflow=previous;window.removeEventListener('resize',resize)}
  },[panelOpen])
  function search(query) {close();navigate(searchUrl(query))}
  function keepFocus(event) {
    if(event.key!=='Tab') return
    const controls=[...panel.current.querySelectorAll('a[href],button,input,summary,select,textarea')].filter(el=>!el.disabled&&el.getClientRects().length)
    const first=controls[0],last=controls.at(-1)
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}
  }
  return <>
    <header className="header night-header">
      <div className="wrap header-inner">
        <button ref={trigger} type="button" className="menu-toggle" aria-label="Abrir menú" aria-expanded={panelOpen} aria-controls="night-menu" onClick={showPanel}><Icon name="menu"/></button>
        <Brand name={business.nombre} descriptor={business.descriptor}/>
        <nav className="nav desktop-nav" aria-label="Principal">
          <a href="/" onClick={close} aria-current={!route.catalog&&!route.generalCatalog&&!route.hash?'page':undefined}>Inicio</a>
          <a href="/catalogo" onClick={close} aria-current={route.generalCatalog||route.catalog?'page':undefined}>Catálogo</a>
          <a href="/#como-pedir" onClick={close}>Cómo pedir</a>
          <a href="/#contacto" onClick={close}>Contacto</a>
        </nav>
        <div className="header-actions">
          <button type="button" className="desktop-search" onClick={showPanel} aria-label="Abrir búsqueda"><Icon name="search" size={20}/></button>
          <button type="button" className="bag" onClick={openOrder} aria-label={'Abrir mi pedido, ' + count + (count === 1 ? ' arreglo' : ' arreglos')}><Icon name="bag" size={21}/><span className="bag-label">Mi pedido</span><b data-empty={count===0||undefined}>{count}</b></button>
        </div>
      </div>
    </header>
    <dialog id="night-menu" className="night-menu" ref={panel} aria-label="Menú de Anthalis" onKeyDown={keepFocus} onClose={()=>setPanelOpen(false)} onCancel={()=>setPanelOpen(false)}>
      <div className="night-menu-head"><button type="button" className="icon-button" aria-label="Cerrar menú" onClick={close} autoFocus><Icon name="close"/></button><Brand name={business.nombre} descriptor={business.descriptor}/><button type="button" className="panel-bag" aria-label={'Ver mi pedido, '+count+(count===1?' arreglo':' arreglos')} onClick={()=>{close();openOrder()}}><Icon name="bag" size={21}/><span>{count}</span></button></div>
      <div className="night-menu-body">
        <p className="nav-kicker">UN DETALLE PARA CADA MOMENTO</p>
        <MenuSearch onSearch={search}/>
        <div className="night-shortcuts"><a href="/catalogo" onClick={close}><Icon name="flower" size={24}/><span>Todo el catálogo<small>Encuentra tu arreglo</small></span><Icon name="arrow" size={18}/></a><a href="/#favoritos" onClick={close}><Icon name="heart" size={24}/><span>Ramos destacados<small>La selección Anthalis</small></span><Icon name="arrow" size={18}/></a></div>
        <nav aria-label="Explorar Anthalis" className="panel-nav">
          {bouquetConfig.enabled&&<a href="/#crea-tu-ramo" onClick={close}>Crea tu ramo <Icon name="arrow" size={17}/></a>}
          <a href="/" onClick={close}>Inicio <Icon name="arrow" size={17}/></a><a href="/#como-pedir" onClick={close}>Cómo pedir <Icon name="arrow" size={17}/></a><a href="/#contacto" onClick={close}>Visítanos y contáctanos <Icon name="pin" size={18}/></a>
        </nav>
        <p className="night-menu-note">Florería en Arequipa<br/><span>Flores para grandes momentos</span></p>
      </div>
      <div className="night-menu-foot"><a href={'https://wa.me/'+business.whatsapp} target="_blank" rel="noreferrer" className="btn btn-gold full"><Icon name="chat" size={20}/>Conversemos por WhatsApp <Icon name="arrow" size={18}/></a></div>
    </dialog>
  </>
}

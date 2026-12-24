import {useLayoutEffect,useRef,useState} from 'react'
import {favoriteFilters,favoriteProducts} from './favorites.js'
import {Piece} from './Catalog.jsx'
import Icon from '../../components/Icon.jsx'
import './favorites.css'

export default function Favorites({products,order,hero}) {
  const [selectedFilter,setActive]=useState(null)
  const active=selectedFilter??favoriteFilters.find(filter=>favoriteProducts(products,filter.id).length)?.id??'mas_vendido'
  const items=favoriteProducts(products,active).slice(0,6)
  return <section id="favoritos" className="favorites" aria-labelledby="favorites-title">
    <div className="wrap">
      <div className="favorites-heading"><h2 id="favorites-title">{hero.favoritos_titulo} <span className="script">{hero.favoritos_acento}</span></h2></div>
      <div className="favorites-filters" role="group" aria-label="Filtrar ramos destacados">{favoriteFilters.map(f=><button key={f.id} type="button" aria-pressed={active===f.id} onClick={()=>setActive(f.id)}>{f.label}</button>)}</div>
      {items.length ? <FavoritesCarousel key={active+':'+items.map(p=>p.id).join(',')} items={items} order={order}/> : <div className="favorites-empty"><p>{active==='en_oferta'?'Por ahora no hay ofertas publicadas.':active==='novedad'?'Pronto compartiremos más novedades.':'Estamos preparando nuestra selección de ramos destacados.'}</p></div>}
    </div>
  </section>
}

function FavoritesCarousel({items,order}) {
  const track=useRef(null),drag=useRef(null),suppressClick=useRef(false)
  const [edges,setEdges]=useState({start:true,end:false,overflow:items.length>1})
  function updateEdges() {
    const element=track.current,max=element.scrollWidth-element.clientWidth
    const next={start:element.scrollLeft<=2,end:element.scrollLeft>=max-2,overflow:max>2}
    setEdges(previous=>previous.start===next.start&&previous.end===next.end&&previous.overflow===next.overflow?previous:next)
  }
  useLayoutEffect(()=>{
    const observer=new ResizeObserver(updateEdges)
    observer.observe(track.current)
    updateEdges()
    return ()=>observer.disconnect()
  },[])
  function move(direction) {
    const element=track.current,first=element.children[0],second=element.children[1]
    if(!second)return
    const step=second.offsetLeft-first.offsetLeft
    element.scrollBy({left:direction*step,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  function keyDown(event) {
    if(event.target!==event.currentTarget)return
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault();move(event.key==='ArrowRight'?1:-1)
    }else if(event.key==='Home'||event.key==='End'){
      event.preventDefault()
      track.current.scrollTo({left:event.key==='Home'?0:track.current.scrollWidth,behavior:'instant'})
    }
  }
  function startDrag(event) {
    suppressClick.current=false
    // El móvil conserva el desplazamiento nativo y su inercia.
    if(event.pointerType!=='mouse'||event.button!==0||!event.isPrimary||!edges.overflow||event.target.closest('button,a'))return
    drag.current={id:event.pointerId,x:event.clientX,y:event.clientY,left:track.current.scrollLeft,moved:false}
  }
  function dragTrack(event) {
    const gesture=drag.current
    if(!gesture||gesture.id!==event.pointerId)return
    const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y
    if(!gesture.moved){
      if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){drag.current=null;return}
      if(Math.abs(dx)<8)return
      gesture.moved=true;suppressClick.current=true
      track.current.dataset.dragging='true'
      track.current.setPointerCapture(event.pointerId)
    }
    event.preventDefault()
    track.current.scrollLeft=gesture.left-dx
  }
  function finishDrag(event) {
    const gesture=drag.current
    if(!gesture||gesture.id!==event.pointerId)return
    drag.current=null
    delete track.current.dataset.dragging
    if(track.current.hasPointerCapture(event.pointerId))track.current.releasePointerCapture(event.pointerId)
    updateEdges()
  }
  return <div className="favorites-carousel" role="region" aria-label="Carrusel de ramos destacados">
    <ul id="favoritos-productos" className="pieces favorites-track" ref={track} aria-label="Arreglos destacados" tabIndex={edges.overflow?0:undefined}
      onScroll={updateEdges} onKeyDown={keyDown} onPointerDown={startDrag} onPointerMove={dragTrack} onPointerUp={finishDrag}
      onPointerCancel={finishDrag} onLostPointerCapture={finishDrag} onDragStart={event=>event.preventDefault()}
      onClickCapture={event=>{if(suppressClick.current&&event.detail!==0){suppressClick.current=false;event.preventDefault();event.stopPropagation()}}}>
      {items.map(p=><Piece key={p.id} p={p} order={order} Heading="h3"/>)}
    </ul>
    {edges.overflow&&<div className="favorites-carousel-controls">
      <div>
        <button type="button" aria-label="Ver ramos destacados anteriores" aria-controls="favoritos-productos" disabled={edges.start} onClick={()=>move(-1)}><Icon name="arrow" size={20}/></button>
        <button type="button" aria-label="Ver siguientes ramos destacados" aria-controls="favoritos-productos" disabled={edges.end} onClick={()=>move(1)}><Icon name="arrow" size={20}/></button>
      </div>
    </div>}
  </div>
}
